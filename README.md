# eseji.kizat.si

Spletna aplikacija za pomoč pri pisanju šolskih esejev za dijake in študente.

- Frontend: Vite + React
- Backend: Express (lokalni razvoj) in Vercel serverless funkcije (produkcija)
- AI: DeepSeek (generiranje teme) in Google Gemini (analiza spisa)
- Preverjanje uporabnika: Cloudflare Turnstile (preverja se tudi na strežniku)

## Lokalni zagon

```bash
npm install
npm run dev
```

- `npm run dev` hkrati zažene frontend (Vite) na `http://localhost:5173` in
  backend (Express) na `http://localhost:3001`.
- Vite v razvoju proxyja `/api` na backend.

Build za produkcijo (prek Express strežnika):

```bash
npm run build
npm start
```

## Okoljske spremenljivke

Vse spremenljivke so dokumentirane v `.env.example`. Kopiraj ga v `.env`:

```bash
cp .env.example .env
```

| Spremenljivka | Stran | Opis |
| --- | --- | --- |
| `VITE_CAPTCHA_MODE` | brskalnik | `auto` / `turnstile` / `dev` |
| `VITE_TURNSTILE_SITE_KEY` | brskalnik (javen) | Javni ključ Cloudflare Turnstile |
| `TURNSTILE_SECRET_KEY` | strežnik (skriven) | Skrivni ključ za `siteverify` |
| `DEEPSEEK_API_KEY` | strežnik (skriven) | DeepSeek API ključ (generiranje teme) |
| `DEEPSEEK_MODEL` | strežnik | Model (privzeto `deepseek-chat`) |
| `GEMINI_API_KEY` | strežnik (skriven) | Google Gemini API ključ (analiza spisa) |
| `GEMINI_MODEL` | strežnik | Model (privzeto `gemini-2.5-flash-lite`) |
| `PORT` | strežnik | Vrata za lokalni Express (privzeto 3001) |

> `VITE_*` spremenljivke se vgradijo v brskalniški JS in so zato javne.
> Ključe `TURNSTILE_SECRET_KEY`, `DEEPSEEK_API_KEY` in `GEMINI_API_KEY` postavi
> **brez** `VITE_` predpone, da ostanejo samo na strežniku.

## Varnost

- **DeepSeek in Gemini API ključa nista izpostavljena brskalniku.** Oba klica
  potekata prek lastnega backend (`/api/generate-topic` in `/api/analyze`).
- **Cloudflare Turnstile** se preverja tudi na strežniku (`siteverify`). Če
  `TURNSTILE_SECRET_KEY` ni nastavljen, se preverjanje preskoči (razvojni način).
- Vgrajeni so osnovno omejevanje števila zahtev, omejitve velikosti vhodov in
  časovne omejitve (`timeout`) za klice AI.

## Cloudflare Turnstile — kako pridobiti ključe

1. Prijavi se v [Cloudflare](https://www.cloudflare.com/) in pojdi na **Turnstile**.
2. Ustvari widget z domeno, kjer bo aplikacija gostovala (npr. `eseji.kizat.si`, za
   lokalni razvoj pa `localhost`).
3. **Site key** vstavi v `VITE_TURNSTILE_SITE_KEY`, **Secret key** pa v
   `TURNSTILE_SECRET_KEY`.

Brez nastavljenega `TURNSTILE_SECRET_KEY` aplikacija deluje v razvojnem načinu
brez pravega preverjanja.

## Namestitev na Vercel

1. Pošlji repozitorij v GitHub in ga poveži z Vercelom (ali uporabi Vercel CLI).
2. V Vercelu (Project → Settings → Environment Variables) dodaj:
   - `VITE_CAPTCHA_MODE` (npr. `auto`)
   - `VITE_TURNSTILE_SITE_KEY` (javni ključ Turnstile)
   - `TURNSTILE_SECRET_KEY` (skrivni ključ Turnstile)
   - `DEEPSEEK_API_KEY`
   - `DEEPSEEK_MODEL` (opcijsko)
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (opcijsko)
3. Deploy. Vercel zazna Vite (`dist/`) ter serverless funkciji `api/analyze.js`
   in `api/generate-topic.js`.

Lokalno lahko serverless funkcije preizkusiš z `vercel dev` (Vercel CLI).

## Omejitve

- Vercel serverless funkcija ima privzeto omejitev telesa zahtevka (~4,5 MB).
  Aplikacija zato slike pred pošiljanjem samodejno pomanjša in stisne v JPEG.
- Vgrajeni in-memory rate limiter deluje po instanci. Za resno porazdeljeno
  omejevanje uporabi Upstash Redis ali Vercel WAF / Firewall.

## Zgradba

- `src/` — React frontend
- `src/flow/flowReducer.js` — tok aplikacije in stanje
- `src/lib/ai.js` — klient za generiranje teme (prek backend)
- `src/lib/analyze.js` — klient za analizo spisa + stiskanje slik
- `src/lib/captcha/` — Turnstile / razvojno preverjanje
- `server/` — Express backend (lokalni razvoj) + integracije (Gemini, DeepSeek,
  Turnstile, rate limit)
- `api/analyze.js`, `api/generate-topic.js` — Vercel serverless funkcije

## Vizualni slog

Slog upošteva navodila v `how-to-style.txt` (barve, tipografija, razmiki,
občutek). Aplikacija je mobile-first in ostane ozka ter osredotočena tudi na
namizju.
