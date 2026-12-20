import os from 'node:os';
import v8 from 'node:v8';

let bootedAt = Date.now();
let requestCount = 0;
let previousCpu = process.cpuUsage();
let previousCpuAt = Date.now();
const recentRequests = [];

function cpuPercent() {
  const now = Date.now();
  const elapsedMs = Math.max(1, now - previousCpuAt);
  const current = process.cpuUsage();
  const cpuMs = ((current.user - previousCpu.user) + (current.system - previousCpu.system)) / 1000;
  previousCpu = current;
  previousCpuAt = now;
  return Math.min(100, Math.round((cpuMs / elapsedMs) * 1000) / 10);
}

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const now = Date.now();
  requestCount += 1;
  recentRequests.push(now);
  while (recentRequests.length && recentRequests[0] < now - 60_000) recentRequests.shift();

  const memory = process.memoryUsage();
  const heapLimit = v8.getHeapStatistics().heap_size_limit;
  const cpu = cpuPercent();
  const requestsPerMinute = recentRequests.length;
  const heapUsedPercent = heapLimit > 0 ? Math.round((memory.heapUsed / heapLimit) * 1000) / 10 : null;

  return res.status(200).json({
    ok: true,
    source: 'vercel-function-runtime',
    sampledAt: new Date(now).toISOString(),
    instance: {
      uptimeSeconds: Math.round(process.uptime()),
      ageSeconds: Math.round((now - bootedAt) / 1000),
      requestCount,
      requestsPerMinute,
      cpuPercent: cpu,
      loadAverage1m: Array.isArray(os.loadavg()) ? Math.round(os.loadavg()[0] * 100) / 100 : null,
      memory: {
        rssBytes: memory.rss,
        heapUsedBytes: memory.heapUsed,
        heapTotalBytes: memory.heapTotal,
        heapLimitBytes: heapLimit,
        externalBytes: memory.external,
        heapUsedPercent
      }
    },
    integrations: {
      supabaseConfigured: Boolean(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL),
      aiProviderConfigured: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
      providerUsage: 'UNAVAILABLE — provider token and billing telemetry are not exposed by this endpoint',
      electricityUsage: 'UNAVAILABLE — runtime CPU is a compute-load proxy, not measured watts or kWh'
    },
    limitations: [
      'Metrics describe this serverless function instance only; Vercel may run multiple instances.',
      'Request counters and charts reset when the function instance restarts.',
      'This endpoint does not query customer records, secrets, or payment data.'
    ]
  });
}
