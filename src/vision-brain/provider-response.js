export function extractGeminiText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((part) => typeof part?.text === 'string')
    .map((part) => part.text.trim())
    .filter(Boolean)
    .join(' ')
    .trim();
}

export function classifyGeminiFailure(status) {
  if (status === 429) {
    return Object.freeze({
      statusCode: 429,
      code: 'PROVIDER_RATE_LIMITED',
      retryable: true,
    });
  }
  return Object.freeze({
    statusCode: 502,
    code: 'PROVIDER_UNAVAILABLE',
    retryable: status === 500 || status === 502 || status === 503 || status === 504,
  });
}
