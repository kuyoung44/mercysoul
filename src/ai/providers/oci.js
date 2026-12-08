import OpenAI from 'openai';

const clean = (value) => typeof value === 'string' ? value.trim() : '';

export function readOciVisionConfig(env = process.env) {
  const region = clean(env.OCI_GENAI_REGION);
  const apiKey = clean(env.OCI_GENAI_API_KEY);
  const project = clean(env.OCI_GENAI_PROJECT_ID);
  const model = clean(env.OCI_GENAI_MODEL);

  if (!region || !/^[a-z0-9-]+$/.test(region)) {
    throw new Error('OCI_GENAI_REGION must be a valid OCI region identifier.');
  }
  if (!apiKey) throw new Error('OCI_GENAI_API_KEY is not configured.');
  if (!project.startsWith('ocid1.generativeaiproject.')) {
    throw new Error('OCI_GENAI_PROJECT_ID must be a Generative AI project OCID.');
  }
  if (!model) throw new Error('OCI_GENAI_MODEL is not configured.');

  return Object.freeze({
    region,
    project,
    model,
    baseURL: `https://inference.generativeai.${region}.oci.oraclecloud.com/openai/v1`,
    apiKey,
  });
}

/**
 * Creates an OCI OpenAI-compatible client.
 * Credentials remain server-side; this adapter never logs or returns secrets.
 */
export function createOciVisionClient({
  env = process.env,
  OpenAIClient = OpenAI,
} = {}) {
  const config = readOciVisionConfig(env);
  return new OpenAIClient({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
    project: config.project,
    timeout: 25_000,
    maxRetries: 0,
  });
}

export function ociVisionProviderStatus(env = process.env) {
  const selected = clean(env.MERCYSOUL_VISION_BRAIN_PROVIDER).toLowerCase() === 'oci';
  return {
    selected,
    configured: Boolean(
      clean(env.OCI_GENAI_REGION) &&
      clean(env.OCI_GENAI_API_KEY) &&
      clean(env.OCI_GENAI_PROJECT_ID) &&
      clean(env.OCI_GENAI_MODEL)
    ),
    regionConfigured: Boolean(clean(env.OCI_GENAI_REGION)),
    projectConfigured: Boolean(clean(env.OCI_GENAI_PROJECT_ID)),
    modelConfigured: Boolean(clean(env.OCI_GENAI_MODEL)),
    authentication: 'oci-generative-ai-api-key',
    executionAuthority: false,
    toolsExecuteAutomatically: false,
  };
}
