/**
 * Build server-side Supabase REST headers.
 * New sb_secret keys are opaque API keys and must not be sent as Bearer JWTs.
 * Legacy service_role keys are JWTs and continue to use Authorization.
 */
export function buildSupabaseHeaders(apiKey, prefer = 'return=minimal') {
  const key = String(apiKey || '');
  const result = {
    apikey: key,
    'Content-Type': 'application/json',
    Prefer: prefer,
  };

  if (key && !key.startsWith('sb_secret_')) {
    result.Authorization = `Bearer ${key}`;
  }

  return result;
}
