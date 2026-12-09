/**
 * Unwrap a Supabase JS RPC result without assuming every RPC returns JSON data.
 * PostgreSQL functions declared RETURNS void legitimately resolve with data=null.
 */
export function unwrapRpcResult(name, result) {
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new TypeError(`${name} returned an invalid RPC result envelope`);
  }

  if (result.error) {
    const code = typeof result.error.code === 'string' ? result.error.code : 'RPC_ERROR';
    const error = new Error(`${name} failed (${code})`);
    error.code = code;
    throw error;
  }

  return result.data ?? null;
}
