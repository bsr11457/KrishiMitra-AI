import crypto from 'crypto';
import { Router } from 'express';
import { dbRepo, sanitizeUser } from '../config/db.ts';
import { hashPassword, requireAuth, signToken, verifyPassword, type AuthenticatedRequest } from '../middleware/auth.ts';
import type { LanguageCode } from '../../src/types/index.ts';

const router = Router();
const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'te', 'kn'];

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      state,
      district,
      village = '',
      preferredLanguage = 'en',
    } = req.body ?? {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const cleanMobile = typeof mobile === 'string' ? mobile.replace(/\D/g, '') : '';
    if (cleanMobile.length < 10 || cleanMobile.length > 13) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    if (!state || typeof state !== 'string' || !district || typeof district !== 'string') {
      res.status(400).json({ error: 'Please select your State and District.' });
      return;
    }

    const existingByEmail = await dbRepo.findUserByIdentifier(email.trim());
    if (existingByEmail) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const existingByMobile = await dbRepo.findUserByIdentifier(cleanMobile);
    if (existingByMobile) {
      res.status(409).json({ error: 'An account with this mobile number already exists.' });
      return;
    }

    const lang: LanguageCode = VALID_LANGS.includes(preferredLanguage) ? preferredLanguage : 'en';
    const userId = `farmer_${crypto.randomUUID()}`;
    const passwordHash = await hashPassword(password);

    const created = await dbRepo.createUser({
      userId,
      name: name.trim().slice(0, 80),
      email: email.trim().toLowerCase(),
      mobile: cleanMobile.slice(-10),
      passwordHash,
      state: state.trim().slice(0, 60),
      district: district.trim().slice(0, 60),
      village: typeof village === 'string' ? village.trim().slice(0, 80) : '',
      preferredLanguage: lang,
      selectedCrops: ['Rice', 'Tomato'],
      createdAt: new Date().toISOString(),
    });

    const token = signToken({ userId: created.userId, email: created.email });
    res.status(201).json({ token, user: sanitizeUser(created) });
  } catch (err) {
    console.error('[Auth] Register failed:', err);
    res.status(500).json({ error: 'Unable to complete registration right now. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body ?? {};
    if (!identifier || typeof identifier !== 'string' || !password || typeof password !== 'string') {
      res.status(400).json({ error: 'Please enter your email/mobile number and password.' });
      return;
    }

    const user = await dbRepo.findUserByIdentifier(identifier.trim());
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials. Please check your email/mobile and password.' });
      return;
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: 'Invalid credentials. Please check your email/mobile and password.' });
      return;
    }

    const token = signToken({ userId: user.userId, email: user.email });
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('[Auth] Login failed:', err);
    res.status(500).json({ error: 'Login failed due to a server error. Please retry.' });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { identifier } = req.body ?? {};
    if (!identifier || typeof identifier !== 'string') {
      res.status(400).json({ error: 'Please provide your registered email or mobile number.' });
      return;
    }
    res.json({
      message:
        'If an account matches those details, password recovery instructions are ready. In this local preview, please register a new farmer account if you forgot your password.',
    });
  } catch {
    res.status(500).json({ error: 'Unable to process recovery request.' });
  }
});

router.get('/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await dbRepo.findUserById(req.auth!.userId);
    if (!user) {
      res.status(404).json({ error: 'Farmer profile not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('[Auth] Get profile failed:', err);
    res.status(500).json({ error: 'Failed to load farmer profile.' });
  }
});

export default router;
