// Preprost in-memory rate limiter (po procesu/instanci).
// OPOZORILO: na serverless platformah (Vercel) je to le osnovna zaščita, ker
// si posamezne instance ne delijo pomnilnika. Za resno, porazdeljeno omejevanje
// uporabi Upstash Redis ali Vercel WAF / Firewall.
const buckets = new Map();
const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX = 20;

export function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || req.connection?.remoteAddress || 'unknown';
}

export function rateLimit(key, { max = DEFAULT_MAX, windowMs = DEFAULT_WINDOW_MS } = {}) {
  const now = Date.now();

  // Priložnostno čiščenje pretečenih vnosov, da se pomnilnik ne kopiči.
  if (buckets.size > 1000) {
    for (const [k, bucket] of buckets.entries()) {
      if (now - bucket.start >= windowMs * 2) {
        buckets.delete(k);
      }
    }
  }

  const bucket = buckets.get(key);

  if (!bucket || now - bucket.start >= windowMs) {
    buckets.set(key, { start: now, count: 1 });
    return { limited: false, remaining: max - 1 };
  }

  bucket.count += 1;
  if (bucket.count > max) {
    return { limited: true, remaining: 0 };
  }
  return { limited: false, remaining: max - bucket.count };
}
