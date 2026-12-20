// sidnemani.com web server (runs on Railway).
//
// 1. Serves the portfolio (the static Astro build in ./dist).
// 2. Routes project paths to the project apps:
//      sidnemani.com/hollow-watch/                 -> Hollow Watch
//      sidnemani.com/ai-threat-detector/           -> AI Threat Detector
//      sidnemani.com/authentication-log-analyzer/  -> Auth Log Analyzer
// 3. Rebuilds the portfolio every hour so README changes on GitHub show up.
//
// App addresses come from environment variables. The defaults use Railway's
// private network, which works when the apps are in the same Railway project.

import { spawn } from 'node:child_process';
import { existsSync, rmSync, renameSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 3000);
const REBUILD_MINUTES = Number(process.env.REBUILD_MINUTES || 60);

export const APPS = [
  {
    // Hollow Watch serves from "/", so the /hollow-watch prefix is removed.
    prefix: '/hollow-watch',
    target: process.env.HOLLOW_WATCH_URL || 'http://hollow-watch.railway.internal:8080',
    strip: true,
  },
  {
    // Streamlit is started with --server.baseUrlPath ai-threat-detector, so the prefix stays.
    prefix: '/ai-threat-detector',
    target: process.env.AI_THREAT_DETECTOR_URL || 'http://ai-threat-detector.railway.internal:8080',
    strip: false,
  },
  {
    prefix: '/authentication-log-analyzer',
    target: process.env.LOG_ANALYZER_URL || 'http://authentication-log-analyzer.railway.internal:8080',
    strip: true,
  },
];

// The apps reject cross-site requests by checking that Origin matches Host.
// The browser sends Origin https://sidnemani.com, but the app sees its own host.
// If the request really came from this site, swap in the app's own origin.
// First value only: proxies (and xfwd below) append to x-forwarded-proto.
const protoOf = (req) => String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();

function fixOrigin(proxyReq, req, target) {
  const origin = req.headers.origin;
  if (!origin) return;
  if (origin === `${protoOf(req)}://${req.headers.host}`) {
    proxyReq.setHeader('origin', new URL(target).origin);
  }
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  app.get('/healthz', (req, res) => res.json({ ok: true }));

  // Always use HTTPS (Railway and Cloudflare set x-forwarded-proto).
  app.use((req, res, next) => {
    const proto = req.headers['x-forwarded-proto'] ? protoOf(req) : null;
    if (proto === 'http') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    if (proto === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    }
    next();
  });

  const proxies = [];
  for (const a of APPS) {
    // /hollow-watch -> /hollow-watch/ so the app's relative links resolve.
    app.use((req, res, next) => {
      const [p, q] = req.originalUrl.split(/\?(.*)/s);
      if (p !== a.prefix) return next();
      res.redirect(308, a.prefix + '/' + (q ? '?' + q : ''));
    });
    const proxy = createProxyMiddleware({
      target: a.target,
      changeOrigin: true,
      ws: true,
      xfwd: true,
      pathFilter: (p) => p.startsWith(a.prefix + '/'),
      pathRewrite: a.strip ? (p) => p.slice(a.prefix.length) : undefined,
      on: {
        proxyReq: (proxyReq, req) => fixOrigin(proxyReq, req, a.target),
        proxyReqWs: (proxyReq, req) => fixOrigin(proxyReq, req, a.target),
        error: (err, req, res) => {
          // res is a socket for websocket upgrades.
          if (res && typeof res.writeHead === 'function' && !res.headersSent) {
            res.writeHead(502, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(appDownPage(a.prefix));
          } else if (res && res.destroy) {
            res.destroy();
          }
        },
      },
    });
    proxies.push(proxy);
    app.use(proxy);
  }

  // Portfolio pages. The handler is swapped after each hourly rebuild.
  let staticHandler = makeStatic();
  app.use((req, res, next) => staticHandler(req, res, next));
  app.use((req, res) => {
    const page = path.join(DIST, '404.html');
    if (existsSync(page)) return res.status(404).sendFile(page);
    res.status(404).type('text').send('Not found');
  });

  app.reloadStatic = () => { staticHandler = makeStatic(); };
  app.proxies = proxies;
  return app;
}

function makeStatic() {
  return express.static(DIST, {
    extensions: ['html'],
    setHeaders: (res, file) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      // Hashed asset files never change; pages are re-checked each visit.
      res.setHeader('Cache-Control', file.includes(`${path.sep}_astro${path.sep}`)
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=0, must-revalidate');
    },
  });
}

function appDownPage(prefix) {
  const name = prefix.slice(1).replace(/-/g, ' ');
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Starting up</title>
<body style="background:#0c0e0d;color:#ecebe6;font:16px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0">
<main style="max-width:32rem;padding:24px"><h1 style="font-size:1.5rem">The ${name} demo is not responding</h1>
<p style="color:#9c9f98">It may be starting up or redeploying. Try again in a minute, or go back to the <a style="color:#f2a93b" href="/">portfolio</a>.</p></main>`;
}

// Rebuild into dist-next, then swap it in. If the build fails, the current site stays.
function rebuild(app) {
  const next = path.join(ROOT, 'dist-next');
  rmSync(next, { recursive: true, force: true });
  const child = spawn('npx', ['astro', 'build', '--outDir', 'dist-next'], { cwd: ROOT, stdio: 'inherit' });
  child.on('exit', (code) => {
    if (code !== 0 || !existsSync(path.join(next, 'index.html'))) {
      console.error(`Rebuild failed (exit ${code}); keeping the current site.`);
      return;
    }
    const old = path.join(ROOT, 'dist-old');
    rmSync(old, { recursive: true, force: true });
    renameSync(DIST, old);
    renameSync(next, DIST);
    app.reloadStatic();
    rmSync(old, { recursive: true, force: true });
    console.log('Rebuilt portfolio from GitHub.');
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createApp();
  const server = app.listen(PORT, '0.0.0.0', () => console.log(`sidnemani.com server on :${PORT}`));
  // Websocket upgrades (Streamlit uses one).
  server.on('upgrade', (req, socket, head) => {
    const p = APPS.findIndex((a) => req.url.startsWith(a.prefix + '/'));
    if (p === -1) return socket.destroy();
    app.proxies[p].upgrade(req, socket, head);
  });
  if (REBUILD_MINUTES > 0) setInterval(() => rebuild(app), REBUILD_MINUTES * 60_000);
}
