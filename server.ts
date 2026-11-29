import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handlePortfolio,
  handleTestimonials,
  handleStudioStatus,
  handleStudioSetup,
  handleStudioLogin
} from './api/_lib/studioBackend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// ── API ROUTES (shared handlers with Vercel Serverless Functions) ──
app.all('/api/portfolio', (req, res) => void handlePortfolio(req, res));
app.all('/api/testimonials', (req, res) => void handleTestimonials(req, res));
app.all('/api/studio/status', (req, res) => void handleStudioStatus(req, res));
app.all('/api/studio/setup', (req, res) => void handleStudioSetup(req, res));
app.all('/api/studio/login', (req, res) => void handleStudioLogin(req, res));

// ── VITE MIDDLEWARE / STATIC FILES ──
const isProd = process.env.NODE_ENV === 'production';

if (!isProd) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {}
    },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
