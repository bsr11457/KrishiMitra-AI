import crypto from 'crypto';
import { Router } from 'express';
import { dbRepo } from '../config/db.ts';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { scoreCropsAgronomically } from '../services/agronomyModel.ts';
import { generateCropRecommendationSummary } from '../services/geminiService.ts';
import type {
  CropRecommendationInput,
  CropRecommendationRecord,
  LanguageCode,
} from '../../src/types/index.ts';

const router = Router();
const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'te', 'kn'];

router.post('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body ?? {};
    const lang: LanguageCode = VALID_LANGS.includes(body.language) ? body.language : 'en';

    const input: CropRecommendationInput = {
      soilType: typeof body.soilType === 'string' && body.soilType ? body.soilType : 'Loamy',
      soilPH: Math.min(9.5, Math.max(3.5, Number(body.soilPH) || 6.5)),
      nitrogen: Math.min(300, Math.max(0, Number(body.nitrogen) || 80)),
      phosphorus: Math.min(200, Math.max(0, Number(body.phosphorus) || 45)),
      potassium: Math.min(250, Math.max(0, Number(body.potassium) || 45)),
      temperature: Math.min(50, Math.max(0, Number(body.temperature) || 28)),
      humidity: Math.min(100, Math.max(5, Number(body.humidity) || 65)),
      rainfall: Math.min(600, Math.max(0, Number(body.rainfall) || 110)),
      availableWater: ['Low', 'Moderate', 'High'].includes(body.availableWater)
        ? body.availableWater
        : 'Moderate',
      location: typeof body.location === 'string' ? body.location.trim().slice(0, 80) : 'India',
      season: ['Kharif', 'Rabi', 'Zaid', 'All Seasons'].includes(body.season)
        ? body.season
        : 'Kharif',
    };

    const scored = scoreCropsAgronomically(input);

    let explanationSummary =
      'These crops match your entered soil profile, seasonal weather, and water availability best.';
    try {
      const aiNotes = await generateCropRecommendationSummary({
        input,
        scoredCrops: scored,
        language: lang,
      });
      explanationSummary = aiNotes.explanationSummary;
      for (const crop of scored) {
        const aiTips = aiNotes.tipsByCrop[crop.cropName.toLowerCase()];
        if (aiTips && aiTips.length > 0) {
          crop.cultivationTips = aiTips.slice(0, 3);
        }
      }
    } catch (aiErr) {
      console.warn('[Recommendations] Gemini explanation skipped:', aiErr);
    }

    const record: CropRecommendationRecord = {
      recommendationId: `rec_${crypto.randomUUID()}`,
      userId: req.auth?.userId,
      input,
      recommendedCrops: scored,
      explanationSummary,
      disclaimer:
        'Suitability scores are calculated from your entered soil and climate parameters. Always verify soil nutrients with a local Soil Health Card lab test before investing.',
      createdAt: new Date().toISOString(),
    };

    if (req.auth?.userId) {
      await dbRepo.saveRecommendation(record);
    }

    res.json({ record, savedToHistory: Boolean(req.auth?.userId) });
  } catch (err) {
    console.error('[Recommendations] Error:', err);
    res.status(500).json({ error: 'Unable to generate crop recommendations right now.' });
  }
});

router.get('/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const records = await dbRepo.getRecommendationHistory(req.auth!.userId);
    res.json({ records });
  } catch (err) {
    console.error('[Recommendations] History error:', err);
    res.status(500).json({ error: 'Unable to load saved recommendations.' });
  }
});

export default router;
