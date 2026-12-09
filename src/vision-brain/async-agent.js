import OpenAI from 'openai';
import { config } from '../../config.js';
import { osStatus } from '../os-core.js';
import {
  getStatusToolCall,
  normalizeProviderError,
  parseStatusToolArguments,
  validateResponsesApiResponse,
  VISION_BRAIN_PROVIDER_TIMEOUT_MS,
} from './provider-guard.js';

const tools = [
  {
    type: 'function',
    name: 'get_mercy_soul_status',
    description: 'Read the current MercySoul OS status snapshot. Never invent status values.',
    async: true,
    strict: true,
    parameters: {
      type: 'object',
      properties: {},
      required: [],
      additionalProperties: false,
    },
  },
];

async function getMercySoulStatus() {
  return {
    source: 'MercySoul OS live server snapshot',
    status: osStatus(),
    observedAt: new Date().toISOString(),
  };
}

function getClient() {
  if (!config.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured.');
  }
  return new OpenAI({
    apiKey: config.OPENAI_API_KEY,
    timeout: VISION_BRAIN_PROVIDER_TIMEOUT_MS,
    maxRetries: 0,
  });
}

const instructions = [
  'You are MercySoul Vision Brain, the premium creative technology intelligence layer of MercySoul OS.',
  'Use the MercySoul status tool when system status is requested or relevant.',
  'Independent parts of a user request should be answered without unnecessarily waiting for unrelated tool work.',
  'Never invent live system status, tool results, deployment state, or external data.',
  'Preserve MercySoul tone: warm, confident, clear, useful, and non-coercive.',
].join(' ');

async function createProviderResponse(client, request) {
  try {
    const response = await client.responses.create(request);
    return validateResponsesApiResponse(response);
  } catch (error) {
    throw normalizeProviderError(error);
  }
}

/**
 * Starts the first Responses API turn. Provider calls have a bounded timeout,
 * no automatic retries, and strict response-shape validation.
 */
export async function startVisionBrainTurn(input) {
  const client = getClient();
  const response = await createProviderResponse(client, {
    model: config.VISION_BRAIN_OPENAI_MODEL,
    tools,
    instructions,
    input,
  });

  const call = getStatusToolCall(response);
  return {
    response,
    call,
    latestResponseId: response.id,
  };
}

/** Executes the read-only status tool outside the model continuation. */
export async function executeVisionBrainTool(call) {
  if (!call || call.name !== 'get_mercy_soul_status') {
    throw new Error('Unsupported Vision Brain tool call.');
  }

  parseStatusToolArguments(call);
  return getMercySoulStatus();
}

/** Continues the same Responses API conversation after the async read completes. */
export async function continueVisionBrainTurn({ previousResponseId, call, result }) {
  if (
    typeof previousResponseId !== 'string' ||
    !previousResponseId.trim() ||
    !call ||
    typeof call.call_id !== 'string' ||
    !call.call_id.trim()
  ) {
    throw new Error('A valid previous response and tool call are required.');
  }

  const client = getClient();
  const response = await createProviderResponse(client, {
    model: config.VISION_BRAIN_OPENAI_MODEL,
    tools,
    instructions,
    previous_response_id: previousResponseId,
    input: [
      {
        type: 'function_call_output',
        call_id: call.call_id,
        output: JSON.stringify(result),
      },
    ],
  });

  return {
    response,
    latestResponseId: response.id,
  };
}

export function visionBrainAsyncStatus() {
  return {
    configured: Boolean(config.OPENAI_API_KEY),
    model: config.VISION_BRAIN_OPENAI_MODEL,
    tool: 'get_mercy_soul_status',
    mode: 'application-managed async function continuation',
    providerTimeoutMs: VISION_BRAIN_PROVIDER_TIMEOUT_MS,
    automaticRetries: 0,
  };
}
