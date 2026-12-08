import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createOciVisionClient,
  ociVisionProviderStatus,
  readOciVisionConfig,
} from './oci.js';

const validEnv = {
  OCI_GENAI_REGION: 'eu-frankfurt-1',
  OCI_GENAI_API_KEY: 'test-secret',
  OCI_GENAI_PROJECT_ID: 'ocid1.generativeaiproject.oc1.eu-frankfurt-1.example',
  OCI_GENAI_MODEL: 'openai.gpt-oss-120b',
  MERCYSOUL_VISION_BRAIN_PROVIDER: 'oci',
};

test('builds the OCI Responses API endpoint from a validated region', () => {
  const config = readOciVisionConfig(validEnv);
  assert.equal(
    config.baseURL,
    'https://inference.generativeai.eu-frankfurt-1.oci.oraclecloud.com/openai/v1',
  );
  assert.equal(config.model, 'openai.gpt-oss-120b');
});

test('fails closed when required OCI settings are missing', () => {
  assert.throws(
    () => readOciVisionConfig({ ...validEnv, OCI_GENAI_API_KEY: '' }),
    /OCI_GENAI_API_KEY is not configured/,
  );
  assert.throws(
    () => readOciVisionConfig({ ...validEnv, OCI_GENAI_PROJECT_ID: 'wrong' }),
    /Generative AI project OCID/,
  );
});

test('rejects region values that could alter the endpoint URL', () => {
  assert.throws(
    () => readOciVisionConfig({ ...validEnv, OCI_GENAI_REGION: 'eu-frankfurt-1/path' }),
    /valid OCI region identifier/,
  );
});

test('constructs a client with server-side credentials and zero automatic retries', () => {
  let received;
  class FakeOpenAI {
    constructor(options) { received = options; }
  }
  createOciVisionClient({ env: validEnv, OpenAIClient: FakeOpenAI });
  assert.equal(received.apiKey, 'test-secret');
  assert.equal(received.project, validEnv.OCI_GENAI_PROJECT_ID);
  assert.equal(received.maxRetries, 0);
  assert.equal(received.timeout, 25_000);
});

test('status reports configuration without disclosing credentials', () => {
  const status = ociVisionProviderStatus(validEnv);
  assert.equal(status.selected, true);
  assert.equal(status.configured, true);
  assert.equal(status.executionAuthority, false);
  assert.equal(JSON.stringify(status).includes('test-secret'), false);
});

test('provider remains unselected unless explicitly configured', () => {
  const status = ociVisionProviderStatus({ ...validEnv, MERCYSOUL_VISION_BRAIN_PROVIDER: 'openai' });
  assert.equal(status.selected, false);
});
