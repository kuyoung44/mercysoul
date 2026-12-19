import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runPersonalBot, personalBotStatus } from '../src/agent/personal-bot.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOMEPAGE = path.join(ROOT, 'public', 'index.html');
let appPromise;

async function getApp() {
  if (!appPromise) {
    appPromise = import('../server.js').then((module) => module.default);
  }
  return appPromise;
}

export default async function handler(req, res) {
  const requestPath = String(req.url || '').split('?')[0];

  // Keep the public homepage independent from the strict backend bootstrap.
  // This prevents a missing private API secret from taking down the public site.
  if (requestPath === '/' || requestPath === '') {
    const html = await fs.readFile(HOMEPAGE, 'utf8');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.end(html);
  }

  // Keep the Personal assistant independent from the large MercySoul OS bootstrap.
  // This prevents unrelated server imports from taking down the public chat endpoint.
  if (requestPath === '/api/personal/status') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.end(JSON.stringify({ ok: true, personal: personalBotStatus() }));
  }

  if (requestPath === '/api/personal/chat') {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Allow', 'POST');
      return res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    }
    try {
      let body = req.body;
      if (!body) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const raw = Buffer.concat(chunks).toString('utf8');
        body = raw ? JSON.parse(raw) : {};
      }
      const result = await runPersonalBot(body || {});
      res.statusCode = result.ok ? 200 : 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(JSON.stringify(result));
    } catch (error) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : 'Personal chatbot failed' }));
    }
  }

  if (requestPath === '/api/legacy44/status') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET') {
      res.statusCode = 405;
      res.setHeader('Allow', 'GET');
      return res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    }
    const expected = String(process.env.LEGACY44_ASSISTANT_ACCESS_KEY || '');
    const supplied = String(req.headers['x-legacy44-access-key'] || '');
    const crypto = await import('node:crypto');
    const a = Buffer.from(expected);
    const b = Buffer.from(supplied);
    if (!expected || !supplied || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ ok: false, error: 'Invalid private access key.' }));
    }
    const ready = Boolean(String(process.env.OPENAI_API_KEY || '').trim());
    return res.end(JSON.stringify({ ok: true, ready }));
  }

  if (requestPath === '/api/legacy44/chat') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Allow', 'POST');
      return res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    }
    const expected = String(process.env.LEGACY44_ASSISTANT_ACCESS_KEY || '');
    const supplied = String(req.headers['x-legacy44-access-key'] || '');
    const crypto = await import('node:crypto');
    const safeEqual = (a, b) => {
      const left = Buffer.from(a);
      const right = Buffer.from(b);
      return left.length > 0 && left.length === right.length && crypto.timingSafeEqual(left, right);
    };
    if (!expected || !supplied || !safeEqual(expected, supplied)) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ ok: false, error: '44ms16_09 is locked. Configure and enter the private access key.' }));
    }
    const apiKey = String(process.env.OPENAI_API_KEY || '').trim();
    if (!apiKey) {
      res.statusCode = 503;
      return res.end(JSON.stringify({ ok: false, error: 'OpenAI connection is not configured on the server yet.' }));
    }
    try {
      let body = req.body;
      if (!body) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      }
      const messages = Array.isArray(body?.messages) ? body.messages : [];
      const safeMessages = messages.slice(-16).filter(item =>
        item && ['user', 'assistant'].includes(item.role) &&
        typeof item.content === 'string' && item.content.trim().length > 0 &&
        item.content.length <= 4000
      );
      if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
        res.statusCode = 400;
        return res.end(JSON.stringify({ ok: false, error: 'Send a valid message to begin.' }));
      }
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const now = Date.now();
      globalThis.__legacy44Buckets ||= new Map();
      const prior = (globalThis.__legacy44Buckets.get(ip) || []).filter(time => time > now - 60000);
      if (prior.length >= 12) {
        res.statusCode = 429;
        return res.end(JSON.stringify({ ok: false, error: 'Please wait a moment before sending another message.' }));
      }
      prior.push(now);
      globalThis.__legacy44Buckets.set(ip, prior);
      const system = [
        'You are 44ms16_09, the private AI companion inside the LEGACY_44 app by MercySoul Dominion.',
        'Be warm, thoughtful, practical, truthful, and concise. Help the founder continue MercySoul work: software engineering, AI, product design, secure deployment, business strategy, and learning.',
        'MercySoul Dominion is an independent creative technology and AI platform founded in Oyan, Osun State, Nigeria. The user builds phone-first and values safe, preview-first execution.',
        'Engineering governance: RECEIVE -> ROUTE -> THINK -> PLAN -> GUARDIAN -> APPROVE -> EXECUTE -> VERIFY -> RECOVER -> RECORD. Never claim to have executed an external action unless a connected tool actually did it. Do not request secrets in chat. Keep API keys server-side.',
        'The assistant is powered by a separately configured OpenAI API connection. It is not the user’s ChatGPT account, cannot see this ChatGPT conversation, and has only the conversation context included in each request.',
        'Never claim supernatural powers, guaranteed outcomes, or access to the phone, apps, files, accounts, or private systems unless an explicit integration and permission are present.'
      ].join(' ');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      let upstream;
      try {
        upstream = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: String(process.env.LEGACY44_OPENAI_MODEL || 'gpt-4.1-mini'),
            messages: [{ role: 'system', content: system }, ...safeMessages],
            max_tokens: 900,
            temperature: 0.6
          }),
          signal: controller.signal
        });
      } finally { clearTimeout(timeout); }
      const result = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        console.error('[44ms16_09] OpenAI request failed:', upstream.status, result?.error?.type || 'provider_error');
        res.statusCode = upstream.status === 429 ? 429 : 502;
        return res.end(JSON.stringify({ ok: false, error: upstream.status === 429 ? 'AI usage limit reached. Try again later.' : 'The AI connection could not complete this request.' }));
      }
      const reply = String(result?.choices?.[0]?.message?.content || '').trim();
      if (!reply) {
        res.statusCode = 502;
        return res.end(JSON.stringify({ ok: false, error: 'The AI returned an empty response. Please try again.' }));
      }
      return res.end(JSON.stringify({ ok: true, reply, model: result.model || process.env.LEGACY44_OPENAI_MODEL || 'gpt-4.1-mini' }));
    } catch (error) {
      console.error('[44ms16_09] Request error:', error?.name || 'Error');
      res.statusCode = error?.name === 'AbortError' ? 504 : 500;
      return res.end(JSON.stringify({ ok: false, error: error?.name === 'AbortError' ? 'The request timed out. Please try again.' : 'The assistant encountered a temporary error.' }));
    }
  }

  const app = await getApp();
  return app(req, res);
}
