import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

// A fake app that echoes the path and headers it receives.
let fake, site, base;
before(async () => {
  fake = http.createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ url: req.url, origin: req.headers.origin ?? null, host: req.headers.host }));
  }).listen(0);
  const t = `http://127.0.0.1:${fake.address().port}`;
  process.env.HOLLOW_WATCH_URL = t;
  process.env.AI_THREAT_DETECTOR_URL = t;
  process.env.LOG_ANALYZER_URL = t;
  const { createApp } = await import('../server.js');
  site = createApp().listen(0);
  base = `http://127.0.0.1:${site.address().port}`;
});
after(() => { site.close(); fake.close(); });

// node:http (not fetch) so the Host header can be set.
const get = (p, headers = {}, method = 'GET') => new Promise((resolve, reject) => {
  const req = http.request(base + p, { headers, method }, (res) => {
    let body = '';
    res.on('data', (c) => (body += c));
    res.on('end', () => resolve({
      status: res.statusCode,
      headers: { get: (k) => res.headers[k] },
      json: async () => JSON.parse(body),
    }));
  });
  req.on('error', reject);
  req.end();
});

test('health check', async () => {
  assert.equal((await get('/healthz')).status, 200);
});

test('strips the prefix for Hollow Watch and the log analyzer', async () => {
  assert.equal((await (await get('/hollow-watch/api/state')).json()).url, '/api/state');
  assert.equal((await (await get('/authentication-log-analyzer/api/sample')).json()).url, '/api/sample');
});

test('keeps the prefix for the Streamlit dashboard', async () => {
  assert.equal((await (await get('/ai-threat-detector/_stcore/health')).json()).url, '/ai-threat-detector/_stcore/health');
});

test('adds the trailing slash, keeping the query', async () => {
  const r = await get('/hollow-watch?x=1');
  assert.equal(r.status, 308);
  assert.equal(r.headers.get('location'), '/hollow-watch/?x=1');
});

test('redirects http to https', async () => {
  const r = await get('/', { 'x-forwarded-proto': 'http', host: 'sidnemani.com' });
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), 'https://sidnemani.com/');
});

test('rewrites a same-site Origin but passes a foreign one through', async () => {
  const h = { 'x-forwarded-proto': 'https', host: 'sidnemani.com' };
  const same = await (await get('/hollow-watch/api/speed', { ...h, origin: 'https://sidnemani.com' }, 'POST')).json();
  assert.equal(same.origin, `http://${same.host}`);
  const evil = await (await get('/hollow-watch/api/speed', { ...h, origin: 'https://evil.example' }, 'POST')).json();
  assert.equal(evil.origin, 'https://evil.example');
});
