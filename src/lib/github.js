// Reads repo details and README.md from the GitHub API at build time.
// In GitHub Actions, GITHUB_TOKEN is set, which raises the rate limit.

import { OWNER, projects } from '../data/projects.js';
import { renderReadme } from './readme.js';

const API = 'https://api.github.com';
const headers = {
  'User-Agent': 'sidnemani-portfolio',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function gh(path, accept) {
  const res = await fetch(API + path, { headers: accept ? { ...headers, Accept: accept } : headers });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${path}`);
  return accept?.includes('raw') ? res.text() : res.json();
}

const cache = new Map();

export async function loadProject(p) {
  if (cache.has(p.slug)) return cache.get(p.slug);
  const job = (async () => {
    const meta = await gh(`/repos/${OWNER}/${p.repo}`);
    if (!meta) throw new Error(`Repo not found: ${OWNER}/${p.repo}`);
    const branch = meta.default_branch;
    const md = await gh(`/repos/${OWNER}/${p.repo}/readme`, 'application/vnd.github.raw+json');
    const ctx = { owner: OWNER, repo: p.repo, branch };
    return {
      ...p,
      title: p.title ?? prettify(meta.name),
      description: p.description ?? meta.description ?? '',
      language: meta.language,
      stars: meta.stargazers_count,
      updated: meta.pushed_at,
      repoUrl: meta.html_url,
      readmeHtml: md ? renderReadme(md, ctx) : null,
      hasMermaid: md ? /```mermaid/.test(md) : false,
    };
  })();
  cache.set(p.slug, job);
  return job;
}

export const loadAll = () => Promise.all(projects.map(loadProject));

function prettify(name) {
  return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
