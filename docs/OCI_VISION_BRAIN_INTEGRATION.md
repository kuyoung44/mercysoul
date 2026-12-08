# OCI Generative AI — MercySoul Vision Brain Integration

## Status

This integration is implemented on the branch `feat/oci-vision-brain-adapter` as an optional provider adapter. It is not enabled by default, has not been connected to an OCI tenancy, has not made a live model request, and has not been deployed.

## Architecture

MercySoul Vision Brain continues to own its prompts, model selection policy, application-side function handling, and execution governance. OCI is an optional inference provider behind the existing OpenAI-compatible Responses API client.

The provider is selected only when:

`MERCYSOUL_VISION_BRAIN_PROVIDER=oci`

Otherwise the existing OpenAI provider remains selected.

## Required server-side environment variables

- `OCI_GENAI_REGION` — OCI region identifier, for example `eu-frankfurt-1`.
- `OCI_GENAI_API_KEY` — OCI Generative AI service API key.
- `OCI_GENAI_PROJECT_ID` — OCID of an existing OCI Generative AI project.
- `OCI_GENAI_MODEL` — model ID supported by the Responses API in the selected region.
- `MERCYSOUL_VISION_BRAIN_PROVIDER` — set to `oci` only for an explicitly approved test environment.

Never put these values in browser code, source control, issue comments, or logs. Do not paste credentials into ChatGPT. Add them through the deployment provider's encrypted environment-variable interface after the test environment is approved.

## Authentication lifecycle

The adapter currently implements OCI Generative AI API-key authentication for controlled testing. Oracle recommends API keys for testing and early development. Production should use OCI IAM-based authentication with an appropriate workload identity and least-privilege policy; that IAM adapter is a separate follow-up and is not implemented here.

## API

The adapter uses the OCI OpenAI-compatible Responses API base URL:

`https://inference.generativeai.<region>.oci.oraclecloud.com/openai/v1`

The OpenAI SDK `project` option supplies the OCI Generative AI project OCID through the OpenAI-Project header. The model and project must both be valid for the selected region.

## Safety boundaries

- OCI is an inference provider, not an authority source.
- OCI model output cannot grant permissions or authorize external mutations.
- Existing application-side tool handling remains in MercySoul.
- The only current Vision Brain tool is the read-only MercySoul status snapshot.
- No OCI sandbox, code interpreter, MCP tool, or autonomous external action is enabled.
- API retries are disabled in the OCI client to avoid duplicate billable requests.
- Provider status exposes configuration booleans only, never credentials.
- OCI is not selected unless the provider environment variable explicitly selects it.

## Validation

Run:

```bash
node --test src/ai/providers/oci.test.js
node --test src/ai/model-router.test.js
npm test
npm run check
```

The unit tests use an injected fake OpenAI client and do not contact OCI or incur charges.

## Live smoke-test checklist

After an OCI project and test credentials are created:

1. Confirm the model supports the OCI Responses API in the chosen region.
2. Add the four OCI settings to a non-production environment only.
3. Set `MERCYSOUL_VISION_BRAIN_PROVIDER=oci` in that non-production environment.
4. Run one harmless prompt such as `Reply with exactly: MERCYSOUL_OCI_OK`.
5. Verify the response, latency, model ID, and provider request ID.
6. Confirm no credentials appear in logs or API responses.
7. Confirm tool calls remain application-mediated and read-only.
8. Remove or rotate the test API key after validation if it is no longer needed.

Do not enable OCI in production, change Vercel production environment variables, or deploy this branch without separate explicit approval.
