import { Router } from 'express';
import { getWeatherForLocation } from '../services/weatherService.ts';

const router = Router();

router.get('/current', async (req, res) => {
  try {
    const location = typeof req.query.location === 'string' ? req.query.location : 'Guntur';
    const data = await getWeatherForLocation(location);
    res.json(data);
  } catch (err) {
    console.error('[Weather] Current error:', err);
    res.status(502).json({
      error:
        err instanceof Error
          ? err.message
          : 'Unable to retrieve live weather data. Please check your connection and retry.',
    });
  }
});

router.get('/forecast', async (req, res) => {
  try {
    const location = typeof req.query.location === 'string' ? req.query.location : 'Guntur';
    const data = await getWeatherForLocation(location);
    res.json(data);
  } catch (err) {
    console.error('[Weather] Forecast error:', err);
    res.status(502).json({
      error:
        err instanceof Error
          ? err.message
          : 'Unable to retrieve 7-day weather forecast. Please retry.',
    });
  }
});

export default router;
