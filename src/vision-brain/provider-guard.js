export const VISION_BRAIN_PROVIDER_TIMEOUT_MS = 15_000;

export class VisionBrainProviderError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'VisionBrainProviderError';
    this.code = code;
  }
}

export function validateResponsesApiResponse(response) {
  if (
    !response ||
    typeof response !== 'object' ||
    typeof response.id !== 'string' ||
    response.id.trim().length === 0 ||
    !Array.isArray(response.output)
  ) {
    throw new VisionBrainProviderError(
      'invalid_provider_response',
      'The AI provider returned an invalid response. Please try again.'
    );
  }
  return response;
}

export function getStatusToolCall(response) {
  const call = response.output.find((item) => item?.type === 'function_call');
  if (!call) return null;
  if (call.name !== 'get_mercy_soul_status') {
    throw new VisionBrainProviderError(
      'unsupported_provider_tool_call',
      'The AI provider requested an unsupported tool. The request was stopped.'
    );
  }
  if (typeof call.call_id !== 'string' || !call.call_id.trim()) {
    throw new VisionBrainProviderError(
      'invalid_provider_tool_call',
      'The AI provider returned an incomplete tool request. The request was stopped.'
    );
  }
  return call;
}

export function normalizeProviderError(error) {
  if (error instanceof VisionBrainProviderError) return error;

  const code = error?.code;
  const name = error?.name;
  const status = Number(error?.status);

  if (
    name === 'APIConnectionTimeoutError' ||
    code === 'ETIMEDOUT' ||
    code === 'UND_ERR_CONNECT_TIMEOUT'
  ) {
    return new VisionBrainProviderError(
      'provider_timeout',
      'The AI provider took too long to respond. Please try again.'
    );
  }

  if (status === 429) {
    return new VisionBrainProviderError(
      'provider_rate_limited',
      'The AI provider is temporarily rate-limiting requests. Please try again shortly.'
    );
  }

  if (status >= 500 || name === 'APIConnectionError') {
    return new VisionBrainProviderError(
      'provider_unavailable',
      'The AI provider is temporarily unavailable. No answer was generated.'
    );
  }

  return new VisionBrainProviderError(
    'provider_request_failed',
    'The AI provider request could not be completed. No external action was taken.'
  );
}

export function parseStatusToolArguments(call) {
  if (!call || typeof call.arguments !== 'string') {
    throw new VisionBrainProviderError(
      'invalid_provider_tool_arguments',
      'The AI provider returned invalid tool arguments. The request was stopped.'
    );
  }

  let args;
  try {
    args = JSON.parse(call.arguments || '{}');
  } catch {
    throw new VisionBrainProviderError(
      'invalid_provider_tool_arguments',
      'The AI provider returned malformed tool arguments. The request was stopped.'
    );
  }

  if (!args || typeof args !== 'object' || Array.isArray(args) || Object.keys(args).length !== 0) {
    throw new VisionBrainProviderError(
      'invalid_provider_tool_arguments',
      'The status tool accepts no arguments. The request was stopped.'
    );
  }
  return args;
}
