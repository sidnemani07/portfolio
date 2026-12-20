# sidnemani.com

My portfolio site. Built with Node.js and [Astro](https://astro.build), hosted on Railway behind Cloudflare.

## How it works

- `src/data/projects.js` lists the repos to show. **This is the only file you normally edit.**
- On every build, the site reads each repo's description, language and `README.md` from the GitHub API and turns the README into that project's page.
- `server.js` serves the built site and routes project paths to the apps on Railway:
  - `/hollow-watch/` → Hollow Watch
  - `/ai-threat-detector/` → AI Threat Detector
  - `/authentication-log-analyzer/` → Auth Log Analyzer
- The server rebuilds the site every hour, so README edits in any project repo show up within the hour. If a rebuild fails, the current site stays up.
- `.github/workflows/ci.yml` runs the tests and a build on every push. Railway waits for it to pass before it deploys.

### App addresses

By default the server reaches the apps over Railway's private network (`<service>.railway.internal:8080`), which needs all four services in the same Railway project. To use other addresses, set `HOLLOW_WATCH_URL`, `AI_THREAT_DETECTOR_URL` or `LOG_ANALYZER_URL`.

## Add a project

1. Add an entry to `src/data/projects.js` (copy an existing one).
2. Commit and push. The site rebuilds itself.

## Mark a project as live

When an app is running on Railway, add its route to `APPS` in `server.js` and set its `live` field to the path, for example
`live: '/hollow-watch/'`. A "Try it live" button appears on its card and page.

## Run it locally

```bash
npm install
npm test        # README renderer and server routing tests
npm run dev     # http://localhost:4321
npm run build   # static site in dist/
node server.js  # serve dist/ on http://localhost:3000
```
