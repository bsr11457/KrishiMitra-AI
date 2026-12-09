import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import multer from 'multer';
import { dbRepo } from '../config/db.ts';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { analyzePlantDisease } from '../services/geminiService.ts';
import type { DiseaseScanResult, LanguageCode } from '../../src/types/index.ts';

const router = Router();
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'te', 'kn'];
const SAMPLE_IMAGES_DIR = path.resolve(process.cwd(), 'src', 'assets', 'images');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new Error('Unsupported image format. Please upload JPEG, PNG, or WebP.'));
      return;
    }
    cb(null, true);
  },
});

router.post('/predict', optionalAuth, upload.single('image'), async (req: AuthenticatedRequest, res) => {
  try {
    const cropName =
      typeof req.body?.cropName === 'string' && req.body.cropName.trim()
        ? req.body.cropName.trim().slice(0, 50)
        : 'Tomato';
    const lang: LanguageCode = VALID_LANGS.includes(req.body?.language)
      ? req.body.language
      : 'en';

    let imageBuffer: Buffer | null = null;
    let mimeType = 'image/jpeg';
    let imagePreview: string | undefined;

    if (req.file) {
      imageBuffer = req.file.buffer;
      mimeType = req.file.mimetype;
    } else if (typeof req.body?.sampleImageName === 'string' && req.body.sampleImageName.trim()) {
      const safeBasename = path.basename(req.body.sampleImageName.trim());
      const resolved = path.resolve(SAMPLE_IMAGES_DIR, safeBasename);
      if (!resolved.startsWith(SAMPLE_IMAGES_DIR + path.sep) || !fs.existsSync(resolved)) {
        res.status(400).json({ error: 'Selected sample image could not be loaded.' });
        return;
      }
      imageBuffer = fs.readFileSync(resolved);
      mimeType = 'image/jpeg';
      imagePreview = `/src/assets/images/${safeBasename}`;
    } else if (typeof req.body?.imageBase64 === 'string' && req.body.imageBase64.startsWith('data:image/')) {
      const match = req.body.imageBase64.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
      if (!match) {
        res.status(400).json({ error: 'Invalid image data. Supported formats: JPEG, PNG, WebP.' });
        return;
      }
      const buf = Buffer.from(match[2], 'base64');
      if (buf.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Image size exceeds the 5 MB limit.' });
        return;
      }
      imageBuffer = buf;
      mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    }

    if (!imageBuffer || imageBuffer.length === 0) {
      res.status(400).json({ error: 'Please capture or upload a plant leaf image before analyzing.' });
      return;
    }

    const analysis = await analyzePlantDisease({
      imageBuffer,
      mimeType,
      cropName,
      language: lang,
    });

    const result: DiseaseScanResult = {
      ...analysis,
      scanId: `scan_${crypto.randomUUID()}`,
      userId: req.auth?.userId,
      imagePreview,
      createdAt: new Date().toISOString(),
    };

    if (req.auth?.userId) {
      await dbRepo.saveDiseaseScan(result);
    }

    res.json({ result, savedToHistory: Boolean(req.auth?.userId) });
  } catch (err) {
    console.error('[Disease] Predict failed:', err);
    const message = err instanceof Error ? err.message : 'Plant disease analysis failed.';
    res.status(502).json({ error: message });
  }
});

router.get('/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const scans = await dbRepo.getDiseaseHistory(req.auth!.userId);
    res.json({ scans });
  } catch (err) {
    console.error('[Disease] History failed:', err);
    res.status(500).json({ error: 'Unable to load scan history.' });
  }
});

router.delete('/history/:scanId', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const removed = await dbRepo.deleteDiseaseScan(req.auth!.userId, req.params.scanId);
    if (!removed) {
      res.status(404).json({ error: 'Scan record not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error('[Disease] Delete scan failed:', err);
    res.status(500).json({ error: 'Unable to delete scan record.' });
  }
});

export default router;
