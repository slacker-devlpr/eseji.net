export const MAX_TOPIC_LENGTH = 500;
export const MAX_TARGET_WORDS = 10_000;

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

export function validAnalysisImages(images) {
  return Array.isArray(images) && images.length > 0 && images.length <= 4 &&
    images.every((img) =>
      img && IMAGE_TYPES.has(img.mimeType) && typeof img.data === 'string' &&
      img.data.length > 0 && img.data.length <= 4_000_000 &&
      img.data.length % 4 === 0 && /^[A-Za-z0-9+/]*={0,2}$/.test(img.data)
    );
}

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
