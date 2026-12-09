import dotenv from 'dotenv';
dotenv.config();

import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './backend/config/db.ts';
import { INDIAN_STATES_DISTRICTS } from './backend/data/indianLocations.ts';
import authRoutes from './backend/routes/authRoutes.ts';
import chatRoutes from './backend/routes/chatRoutes.ts';
import cropRoutes from './backend/routes/cropRoutes.ts';
import diseaseRoutes from './backend/routes/diseaseRoutes.ts';
import marketRoutes from './backend/routes/marketRoutes.ts';
import profileRoutes from './backend/routes/profileRoutes.ts';
import recommendationRoutes from './backend/routes/recommendationRoutes.ts';
import weatherRoutes from './backend/routes/weatherRoutes.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  await connectDatabase();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));
  app.use(express.urlencoded({ extended: true, limit: '6mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a moment before trying again.' },
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'KrishiMitra AI',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      openWeatherConfigured: Boolean(process.env.OPENWEATHER_API_KEY?.trim()),
      agmarknetConfigured: Boolean(process.env.DATA_GOV_API_KEY?.trim()),
      plantVillageMlConfigured: Boolean(process.env.HUGGINGFACE_API_KEY?.trim()),
    });
  });

  app.get('/api/locations', (_req, res) => {
    res.json({ states: INDIAN_STATES_DISTRICTS });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/crops', cropRoutes);
  app.use('/api/disease', diseaseRoutes);
  app.use('/api/weather', weatherRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/market', marketRoutes);
  app.use('/api/chat', chatRoutes);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'Image size must be 5 MB or smaller.' });
        return;
      }
      res.status(400).json({ error: `Upload error: ${err.message}` });
      return;
    }
    if (err instanceof Error) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Unexpected server error.' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KrishiMitra AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start KrishiMitra AI server:', err);
  process.exit(1);
});
