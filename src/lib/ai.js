// Generiranje teme poteka prek lastnega backend (Vercel serverless funkcija
// /api/generate-topic), zato DeepSeek API ključ NI izpostavljen v brskalniku.
export async function generateTopic(token) {
  let response;
  try {
    response = await fetch('/api/generate-topic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token || null }),
    });
  } catch (err) {
    throw new Error('Strežnik ni dosegljiv. Preveri internetno povezavo in poskusi znova.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || 'Napaka pri generiranju teme.');
  }

  if (!data || typeof data.topic !== 'string' || typeof data.instructions !== 'string') {
    throw new Error('Strežnik ni vrnil veljavne teme.');
  }

  return { topic: data.topic, instructions: data.instructions };
}
