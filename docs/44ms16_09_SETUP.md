# 44ms16_09 setup

44ms16_09 is a separate OpenAI API-powered assistant for the LEGACY_44 Android app. It is not a ChatGPT account login and cannot automatically import a ChatGPT conversation.

## Required Vercel environment variables

Configure these in the MercySoul Vercel project's **Preview** environment first. Do not put secrets in Git, the APK, public HTML, or chat messages.

- `OPENAI_API_KEY`: a valid OpenAI API key with API billing/usage enabled. Server-side only.
- `LEGACY44_ASSISTANT_ACCESS_KEY`: a separate long random access key that the owner enters on the assistant screen.
- `LEGACY44_OPENAI_MODEL`: optional; defaults to `gpt-4.1-mini`.

Generate the access key on the Android phone in Termux:

```sh
openssl rand -hex 32
```

Copy the generated value directly into Vercel Project Settings → Environment Variables as `LEGACY44_ASSISTANT_ACCESS_KEY`. Keep it private. Then add `OPENAI_API_KEY` in the same Preview environment. Redeploy the Preview deployment after setting variables.

## First-use check

1. Open the LEGACY_44 app and choose **44ms16_09**.
2. Enter the access key generated above.
3. Send a short test message.
4. The app stores chat history locally on that device. The access key is held in session storage and is cleared when the browser session ends or the user locks the assistant.

## Security notes

- The OpenAI API key is only read by the server; it is never sent to the app.
- Requests require the private access key and are limited to a small recent message window and message size.
- The in-memory IP rate limiter is best-effort and is not a substitute for a durable Vercel Firewall rule.
- Do not send passwords, payment credentials, API keys, or highly sensitive personal data.
- Promote the variables to Production only after the Preview deployment and chat flow have been tested.
- OpenAI API usage may incur charges under the API account's billing terms. Set usage limits/alerts in the OpenAI platform.
