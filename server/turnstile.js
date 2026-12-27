const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY;
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function isTurnstileEnabled() {
  return Boolean(TURNSTILE_SECRET);
}

// Preveri Cloudflare Turnstile žeton na strežniku (siteverify).
// Če skrivni ključ ni nastavljen, preverjanje preskočimo (razvojni način).
export async function verifyTurnstileToken(token, ip) {
  if (!TURNSTILE_SECRET) {
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      const err = new Error('Preverjanje trenutno ni na voljo.');
      err.status = 503;
      throw err;
    }
    return { ok: true, skipped: true };
  }

  if (!token || typeof token !== 'string' || !token.trim()) {
    const err = new Error('Manjka preveritveni žeton. Osveži stran in poskusi znova.');
    err.status = 400;
    throw err;
  }

  let response;
  try {
    response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: TURNSTILE_SECRET,
        response: token,
        remoteip: ip || undefined,
      }),
    });
  } catch (err) {
    const wrapped = new Error('Preverjanje ni uspelo. Poskusi znova.');
    wrapped.status = 502;
    throw wrapped;
  }

  const data = await response.json().catch(() => null);

  if (!data || data.success !== true) {
    const wrapped = new Error('Preverjanje ni uspelo. Osveži stran in poskusi znova.');
    wrapped.status = 403;
    throw wrapped;
  }

  return { ok: true };
}
