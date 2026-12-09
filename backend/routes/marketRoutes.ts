import { Router } from 'express';
import { getMarketPrices, getMarketTrends } from '../services/marketService.ts';

const router = Router();

router.get('/prices', async (req, res) => {
  try {
    const state = typeof req.query.state === 'string' ? req.query.state.trim() : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district.trim() : undefined;
    const crop = typeof req.query.crop === 'string' ? req.query.crop.trim() : undefined;
    const mandi = typeof req.query.mandi === 'string' ? req.query.mandi.trim() : undefined;

    const payload = await getMarketPrices({ state, district, crop, mandi });
    res.json(payload);
  } catch (err) {
    console.error('[Market] Prices error:', err);
    res.status(500).json({ error: 'Unable to retrieve mandi price records.' });
  }
});

router.get('/trends', async (req, res) => {
  try {
    const crop = typeof req.query.crop === 'string' ? req.query.crop.trim() : 'Rice';
    const payload = await getMarketTrends(crop);
    res.json(payload);
  } catch (err) {
    console.error('[Market] Trends error:', err);
    res.status(500).json({ error: 'Unable to load mandi price trends.' });
  }
});

export default router;
