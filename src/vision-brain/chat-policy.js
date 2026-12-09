const PRICE_PATTERN = /\b(price|prices|pricing|cost|costs|how much|payment|pay|paying|catalog|catalogue|fee|fees|price list|list of prices)\b/i;
const SERVICE_PATTERN = /\b(service|services|options|offerings|what do you sell|what do you offer|what services do you offer|what does mercy?soul sell)\b/i;
const BLOCKED_PATTERNS = [
  /\b(kill|murder|assassinate|bomb|terrorize|terrorise)\b/i,
  /\b(hurt|harm|attack|threaten)\s+(someone|somebody|him|her|them|people|person)\b/i,
  /\b(make|build|create)\s+(a\s+)?(bomb|explosive|weapon)\b/i,
];

export function isPriceInquiry(message) {
  return PRICE_PATTERN.test(String(message || ''));
}

export function isServiceInquiry(message) {
  return SERVICE_PATTERN.test(String(message || ''));
}

export function isBlockedPrompt(message) {
  const value = String(message || '');
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(value));
}
