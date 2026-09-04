import { generateTopic } from '../server/deepseek.js';
import { verifyTurnstileToken } from '../server/turnstile.js';
import { getClientIp, rateLimit } from '../server/rate-limit.js';

// Vercel serverless funkcija za generiranje teme (Node.js runtime).
// DeepSeek API ključ ostane na strežniški strani (Vercel environment variables).
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metoda ni dovoljena.' });
  }

  const ip = getClientIp(req);

  if (rateLimit(`topic:${ip}`, { max: 30, windowMs: 60_000 }).limited) {
    return res.status(429).json({ error: 'Preveč zahtev. Poskusi znova čez nekaj trenutkov.' });
  }

  try {
    const { token } = req.body || {};
    await verifyTurnstileToken(token, ip);

    const result = await generateTopic();
    return res.status(200).json(result);
  } catch (err) {
    console.error('Napaka pri generiranju teme:', err);
    return res.status(err.status || 500).json({
      error: err.message || 'Prišlo je do napake pri generiranju teme.',
    });
  }
}
