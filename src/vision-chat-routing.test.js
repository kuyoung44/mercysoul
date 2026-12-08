import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const vercel = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const routes = vercel.routes;
const chatRouteIndex = routes.findIndex((route) => route.src === '/api/chat/?' && route.dest === '/api/chat.js');
const catchAllRouteIndex = routes.findIndex((route) => route.src === '/api/(.*)' && route.dest === '/api/index.js');

test('Vision Brain chat has a dedicated route before the API catch-all', () => {
  assert.notEqual(chatRouteIndex, -1, 'dedicated /api/chat route must exist');
  assert.notEqual(catchAllRouteIndex, -1, 'API catch-all route must remain configured');
  assert.ok(chatRouteIndex < catchAllRouteIndex, 'dedicated chat route must win before catch-all');
});

test('Vision Brain chat function retains raw multipart parsing configuration', () => {
  const handler = fs.readFileSync(new URL('../api/chat.js', import.meta.url), 'utf8');
  assert.match(handler, /export const config = \{ api: \{ bodyParser: false \} \}/);
});

test('Vision Brain page reads the API reply envelope and legacy top-level reply', () => {
  const page = fs.readFileSync(new URL('../public/vision.html', import.meta.url), 'utf8');
  assert.match(page, /data\?\.data\?\.reply\|\|data\?\.reply/);
  assert.match(page, /fetch\('\/api\/chat'/);
});
