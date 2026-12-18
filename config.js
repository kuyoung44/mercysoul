import crypto from 'node:crypto';

// Optional integrations must not prevent unrelated public or operational routes
// from starting. Each feature must check its own configuration before use.
const optional = (name, fallback = '') => String(process.env[name] || fallback).trim();

export const config = Object.freeze({
  GEMINI_API_KEY: optional('GEMINI_API_KEY'),
  GEMINI_MODEL: optional('GEMINI_MODEL', 'gemini-2.5-flash'),
  ALLOWED_ORIGINS: optional('ALLOWED_ORIGINS').split(',').map(v => v.trim()).filter(Boolean),
  ADMIN_API_TOKEN: optional('ADMIN_API_TOKEN'),
  OPENAI_API_KEY: optional('OPENAI_API_KEY'),
  VISION_BRAIN_OPENAI_MODEL: optional('VISION_BRAIN_OPENAI_MODEL', 'gpt-5.6-luna'),
  CHAT_RATE_LIMIT: 20,
  HEALTH_RATE_LIMIT: 100,
  RATE_WINDOW_MS: 60_000,
  CHAT_TIMEOUT_MS: 25_000,
  MAX_MESSAGE_LENGTH: 4000,
});

export function hashIp(ip) {
  return crypto.createHash('sha256').update(String(ip || 'unknown')).digest('hex').slice(0, 16);
}
