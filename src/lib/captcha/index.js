export function resolveCaptchaConfig() {
  const mode = import.meta.env.VITE_CAPTCHA_MODE || 'auto';
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

  if (mode === 'turnstile') {
    return siteKey
      ? { mode: 'turnstile', siteKey }
      : { mode: 'unconfigured', siteKey: '' };
  }

  if (mode === 'dev') {
    return { mode: 'dev', siteKey: '' };
  }

  // auto: Turnstile, če je ključ na voljo, sicer razvojni način.
  if (siteKey) {
    return { mode: 'turnstile', siteKey };
  }
  return { mode: 'dev', siteKey: '' };
}
