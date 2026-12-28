import { analyzeWithGemini } from '../server/gemini.js';
import { verifyTurnstileToken } from '../server/turnstile.js';
import { getClientIp, rateLimit } from '../server/rate-limit.js';
import { validateAnalysisContext } from '../server/analysis-context.js';

// Vercel serverless funkcija za analizo spisa (Node.js runtime).
// Gemini API ključ ostane na strežniški strani (Vercel environment variables).
const MAX_TEXT_LENGTH = 50_000;
const MAX_IMAGES = 4;
// Posamezna slika (base64). Vercel ima privzeto omejitev telesa ~4,5 MB na zahtevek.
const MAX_IMAGE_BASE64_LENGTH = 4_000_000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metoda ni dovoljena.' });
  }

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
      if (text.length > MAX_TEXT_LENGTH) {
        return res.status(400).json({ error: 'Besedilo spisa je predolgo.' });
      }
    } else if (type === 'image') {
      if (
        !Array.isArray(images) ||
        images.length === 0 ||
        images.length > MAX_IMAGES ||
        images.some(
          (img) =>
            !img ||
            typeof img.data !== 'string' ||
            !img.data ||
            !img.mimeType ||
            img.data.length > MAX_IMAGE_BASE64_LENGTH,
        )
      ) {
        return res.status(400).json({ error: 'Slike niso bile pravilno posredovane.' });
      }
    } else {
      return res.status(400).json({ error: 'Neveljaven tip vnosa.' });
    }

    await verifyTurnstileToken(token, ip);

    const result = await analyzeWithGemini({ type, text, images, topic, length });
    return res.status(200).json(result);
  } catch (err) {
    console.error('Napaka pri analizi spisa:', err);
    return res.status(err.status || 500).json({
      error: err.message || 'Prišlo je do napake pri analizi spisa.',
    });
  }
}
