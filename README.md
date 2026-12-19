# sidnemani.com

My portfolio site. Built with Node.js and [Astro](https://astro.build), hosted on GitHub Pages.

## How it works

- `src/data/projects.js` lists the repos to show. **This is the only file you normally edit.**
- On every build, the site reads each repo's description, language and `README.md` from the GitHub API and turns the README into that project's page.
- `.github/workflows/deploy.yml` tests, builds and publishes the site on every push to `main` and once an hour, so README edits in any project repo show up within the hour.

## Add a project

1. Add an entry to `src/data/projects.js` (copy an existing one).
2. Commit and push. The site rebuilds itself.

## Mark a project as live

When an app is running on Railway, set its `live` field to the app's URL, for example
`live: 'https://hollow-watch.sidnemani.com'`. A "Try it live" button appears on its card and page.

## Run it locally

```bash
npm install
npm test        # unit tests for the README renderer
npm run dev     # http://localhost:4321
npm run build   # static site in dist/
```
