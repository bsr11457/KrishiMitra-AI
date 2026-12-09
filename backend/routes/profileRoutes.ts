import { Router } from 'express';
import { dbRepo, sanitizeUser } from '../config/db.ts';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import type { LanguageCode } from '../../src/types/index.ts';

const router = Router();
const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'te', 'kn'];

router.put('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { name, mobile, state, district, village, preferredLanguage, selectedCrops } = req.body ?? {};
    const patch: Record<string, unknown> = {};

    if (typeof name === 'string' && name.trim().length >= 2) {
      patch.name = name.trim().slice(0, 80);
    }
    if (typeof mobile === 'string') {
      const cleanMobile = mobile.replace(/\D/g, '');
      if (cleanMobile.length < 10 || cleanMobile.length > 13) {
        res.status(400).json({ error: 'Mobile number must be 10 digits.' });
        return;
      }
      patch.mobile = cleanMobile.slice(-10);
    }
    if (typeof state === 'string' && state.trim()) {
      patch.state = state.trim().slice(0, 60);
    }
    if (typeof district === 'string' && district.trim()) {
      patch.district = district.trim().slice(0, 60);
    }
    if (typeof village === 'string') {
      patch.village = village.trim().slice(0, 80);
    }
    if (VALID_LANGS.includes(preferredLanguage)) {
      patch.preferredLanguage = preferredLanguage;
    }
    if (Array.isArray(selectedCrops)) {
      patch.selectedCrops = selectedCrops
        .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        .slice(0, 15);
    }

    const updated = await dbRepo.updateUser(req.auth!.userId, patch);
    if (!updated) {
      res.status(404).json({ error: 'Farmer profile not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error('[Profile] Update failed:', err);
    res.status(500).json({ error: 'Failed to update farmer profile.' });
  }
});

router.delete('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const deleted = await dbRepo.deleteUserCascade(req.auth!.userId);
    if (!deleted) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    res.json({ message: 'Account and saved agricultural records permanently deleted.' });
  } catch (err) {
    console.error('[Profile] Delete failed:', err);
    res.status(500).json({ error: 'Failed to delete account.' });
  }
});

export default router;
