import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { analyzeWithGemini } from './gemini.js';
import { generateTopic } from './deepseek.js';
import { verifyTurnstileToken } from './turnstile.js';
import { getClientIp, rateLimit } from './rate-limit.js';
import { validateAnalysisContext } from './analysis-context.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '15mb' }));

// Preprost CORS samo za lokalni razvoj. V produkciji (Vercel) sta frontend in
// API na istem izvoru, zato CORS ni potreben.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.post('/api/generate-topic', async (req, res) => {
  const ip = getClientIp(req);
  if (rateLimit(`topic:${ip}`, { max: 30, windowMs: 60_000 }).limited) {
    return res.status(429).json({ error: 'Preveč zahtev. Poskusi znova čez nekaj trenutkov.' });
  }

  try {
    const { token } = req.body || {};
    await verifyTurnstileToken(token, ip);
    const result = await generateTopic();
    res.json(result);
  } catch (err) {
    console.error('Napaka pri generiranju teme:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Napaka pri generiranju teme.',
    });
  }
});

app.post('/api/analyze', async (req, res) => {
  const ip = getClientIp(req);
  if (rateLimit(`analyze:${ip}`, { max: 10, windowMs: 60_000 }).limited) {
    return res.status(429).json({ error: 'Preveč analiz. Poskusi znova čez nekaj trenutkov.' });
  }

  try {
    const { type, text, images, topic, length, token } = req.body || {};
    const contextError = validateAnalysisContext({ topic, length });
    if (contextError) {
      return res.status(400).json({ error: contextError });
    }

    if (type === 'text') {
      if (typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ error: 'Besedilo spisa je prazno.' });
      }
      if (text.length > 50_000) {
        return res.status(400).json({ error: 'Besedilo spisa je predolgo.' });
      }
    } else if (type === 'image') {
      if (
        !Array.isArray(images) ||
        images.length === 0 ||
        images.length > 4 ||
        images.some(
          (img) =>
            !img ||
            typeof img.data !== 'string' ||
            !img.data ||
            !img.mimeType ||
            img.data.length > 4_000_000,
        )
      ) {
        return res.status(400).json({ error: 'Slike niso bile pravilno posredovane.' });
      }
    } else {
      return res.status(400).json({ error: 'Neveljaven tip vnosa.' });
    }

    await verifyTurnstileToken(token, ip);

    const result = await analyzeWithGemini({ type, text, images, topic, length });
    res.json(result);
  } catch (err) {
    console.error('Napaka pri analizi spisa:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Prišlo je do napake pri analizi spisa.',
    });
  }
});

// V produkciji postreže zgrajeno frontend aplikacijo (če obstaja).
const distDir = path.join(__dirname, '..', 'dist');
const distIndex = path.join(distDir, 'index.html');

if (fs.existsSync(distIndex)) {
  app.use(express.static(distDir));
  app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(distIndex);
  });
}

app.listen(PORT, () => {
  console.log(`API strežnik teče na http://localhost:${PORT}`);
});
