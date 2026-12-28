const API_URL = 'https://api.deepseek.com/chat/completions';

export async function callDeepSeek(system, content, {
  signal = AbortSignal.timeout(30_000),
  temperature = 0.4,
  maxTokens = 32768,
} = {}) {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) throw new Error('API ključ za DeepSeek ni nastavljen.');

  let response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'deepseek-flash',
        messages: [{ role: 'system', content: system }, { role: 'user', content }],
        thinking: { type: 'disabled' },
        temperature,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      }),
      signal,
    });
  } catch {
    throw new Error('Povezava s storitvijo DeepSeek ni uspela. Poskusi znova.');
  }
  if (!response.ok) {
    throw new Error(`Napaka storitve DeepSeek (HTTP ${response.status}).`);
  }
  const data = await response.json().catch(() => null);
  const choice = data?.choices?.[0];
  if (choice?.finish_reason === 'length') {
    throw new Error('Odgovor modela je bil predolg. Poskusi s krajšim spisom.');
  }
  const result = choice?.message?.content;
  if (typeof result !== 'string' || !result.trim()) {
    throw new Error('Storitev DeepSeek ni vrnila vsebine.');
  }
  return result;
}
