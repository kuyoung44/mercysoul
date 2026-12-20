import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const routes = config.routes || [];

test('main homepage chat route reaches the dedicated multipart chat handler before the API fallback', () => {
  const chatIndex = routes.findIndex(route => route.src === '/api/chat/?');
  const fallbackIndex = routes.findIndex(route => route.src === '/api/(.*)');
  assert.ok(chatIndex >= 0, 'explicit /api/chat route must exist');
  assert.ok(fallbackIndex >= 0, 'general API fallback must exist');
  assert.ok(chatIndex < fallbackIndex, 'specific chat route must precede catch-all');
  assert.equal(routes[chatIndex].dest, '/api/chat.js');
  assert.equal(existsSync(new URL('../api/chat.js', import.meta.url)), true);
});

test('root frontend and chat backend use the approved Vision Brain tagline', () => {
  const frontend = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const backend = readFileSync(new URL('../api/chat.js', import.meta.url), 'utf8');
  assert.match(frontend, /Where Imagination &amp; Intelligence Meet/);
  assert.match(backend, /Where Imagination & Intelligence Meet/);
  assert.match(frontend, /fetch\('\/api\/chat'/);
});
