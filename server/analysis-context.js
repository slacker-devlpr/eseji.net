export const MAX_TOPIC_LENGTH = 500;
export const MAX_TARGET_WORDS = 10_000;

// Both API entry points validate context before contacting external services.
export function validateAnalysisContext({ topic, length }) {
  if (topic != null && (typeof topic !== 'string' || topic.length > MAX_TOPIC_LENGTH)) {
    return 'Tema mora biti besedilo z največ 500 znaki.';
  }
  if (length != null && (!Number.isSafeInteger(length) || length < 1 || length > MAX_TARGET_WORDS)) {
    return 'Dolžina mora biti celo število med 1 in 10000.';
  }
  return null;
}
