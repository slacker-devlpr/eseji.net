const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';
const REQUEST_TIMEOUT_MS = 30_000;

const SYSTEM_MESSAGE = `Ti si strokovni pomočnik za pisanje šolskih esejev za dijake in študente v Sloveniji.

Tvoja naloga je, da predlagaš ENO temo za esej in pripraviš SPLOŠNA navodila, ki dijaku pomagajo pri pisanju.

ODGOVORI IZKLJUČNO z enim veljavnim JSON objektom in ničemer drugim — brez uvoda, brez pojasnil, brez markdown in brez kodnih blokov.

JSON objekt mora imeti NATANKO ti dve polji in nobenega drugega polja:
1. "topic" — tema eseja, napisana v pravilni slovenščini, kot jasno vprašanje ali trditev.
2. "instructions" — splošna navodila v slovenščini, ki pojasnijo, o čem naj dijak piše in kako naj strukturira esej (uvod, jedro, zaključek in lastno mnenje).

Vsakič generiraj drugačno in težko ponavljivo temo.

Primer pravilnega odgovora (to je samo primer — ti si temo sam izmisliš, ):
{
  "topic": "Ali družbena omrežja mladim bolj koristijo ali škodujejo?",
  "instructions": "Razmisli o tem, kako družbena omrežja vplivajo na vsakdanje življenje mladih. Obravnavaš lahko njihove prednosti, kot so povezovanje, obveščanje in ustvarjalnost, ter slabosti, kot so pritisk vrstnikov, primerjanje z drugimi in preživljanje preveč časa na spletu. Na koncu predstavi svoje mnenje in ga utemelji."
}

POMEMBNA PRAVILA:
- Vrni SAMO JSON objekt, brez kakršnegakoli besedila pred njim ali za njim.
- Ne dodajaj nobenih drugih polj razen "topic" in "instructions".
- NE uporabljaj vezaja (-) ali pomišljaja (—) v besedilu topic ali instructions.
- Tema naj bo zanimiva, aktualna in primerna za šolski esej; izmenjuj različna področja (družba, šola, tehnologija, okolje, kultura, etika, vsakdanje življenje).
- Navodila naj bodo splošna, koristna in ne preveč podrobna; vodijo naj k premišljenemu eseju z jasnim lastnim mnenjem.
- Vse besedilo naj bo v pravilni, naravni slovenščini.`;

function stripCodeFences(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '');
}

// Generira temo in navodila prek DeepSeek API. Izvaja se STRANI OD BRKALNIKA,
// zato DEEPSEEK_API_KEY ni izpostavljen uporabniku.
export async function generateTopic() {
  if (!DEEPSEEK_API_KEY) {
    const err = new Error('API ključ za DeepSeek ni nastavljen (DEEPSEEK_API_KEY).');
    err.status = 500;
    throw err;
  }

  let response;
  try {
    response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_MESSAGE },
          {
            role: 'user',
            content:
              'Predlagaj eno temo za šolski esej in pripravi splošna navodila. Odgovori izključno z JSON objektom.',
          },
        ],
        temperature: 0.9,
        response_format: { type: 'json_object' },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    const wrapped = new Error('Povezava s storitvijo AI ni uspela. Poskusi znova.');
    wrapped.status = 502;
    throw wrapped;
  }

  if (!response.ok) {
    const wrapped = new Error(`Napaka pri generiranju teme (HTTP ${response.status}).`);
    wrapped.status = response.status >= 500 ? 502 : 400;
    throw wrapped;
  }

  const data = await response.json().catch(() => null);
  const content = data?.choices?.[0]?.message?.content;

  if (!content || typeof content !== 'string') {
    const wrapped = new Error('Storitev AI ni vrnila vsebine.');
    wrapped.status = 502;
    throw wrapped;
  }

  let parsed;
  try {
    parsed = JSON.parse(stripCodeFences(content));
  } catch (err) {
    const wrapped = new Error('Odgovor AI ni bil veljaven JSON.');
    wrapped.status = 502;
    throw wrapped;
  }

  const topic = typeof parsed.topic === 'string' ? parsed.topic.trim() : '';
  const instructions =
    typeof parsed.instructions === 'string' ? parsed.instructions.trim() : '';

  if (!topic || !instructions) {
    const wrapped = new Error('Odgovor AI ne vsebuje polj topic in instructions.');
    wrapped.status = 502;
    throw wrapped;
  }

  return { topic, instructions };
}
