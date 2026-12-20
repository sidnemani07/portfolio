// The one file you edit to control the portfolio.
//
// Each entry points at a GitHub repo. The site pulls the repo's description,
// language, last-update date and README.md from GitHub on every build.
//
//   slug      -> page URL: sidnemani.com/projects/<slug>/
//   repo      -> GitHub repo name under OWNER
//   group     -> "featured" (big cards) or "more" (small cards)
//   tag       -> short label shown on the card
//   live      -> URL of the running app (Railway). null hides the button.
//   play      -> URL of a browser version of a game. null hides the button.
//   note      -> one honest line shown when there is no live version

export const OWNER = 'sidnemani07';

export const projects = [
  {
    slug: 'hollow-watch',
    repo: 'hollow-watch',
    group: 'featured',
    tag: 'Hackathon · Patriot HackFest',
    live: 'https://hollow-watch-production.up.railway.app',
    play: null,
    note: null,
  },
  {
    slug: 'ai-threat-detector',
    repo: 'ai-threat-detector',
    group: 'featured',
    tag: 'Machine learning · Intrusion detection',
    title: 'AI Threat Detector',
    description: 'Random Forest model trained on CIC-IDS2017 that classifies a network flow as Normal or Attack, served by a FastAPI endpoint with a Streamlit dashboard.',
    live: 'https://ai-threat-detector-production.up.railway.app',
    play: null,
    note: null,
  },
  {
    slug: 'authentication-log-analyzer',
    repo: 'authentication-log-analyzer',
    group: 'featured',
    tag: 'Security tooling · Detection',
    live: 'https://authentication-log-analyzer-production.up.railway.app',
    play: null,
    note: null,
  },
  {
    slug: 'nanogpt-cuda-kernels',
    repo: 'nanogpt-cuda-kernels',
    group: 'featured',
    tag: 'GPU · CUDA · Deep learning',
    title: 'nanoGPT with Custom CUDA Kernels',
    live: null,
    play: null,
    note: 'Needs an NVIDIA GPU to run, so this one is a write-up.',
  },
  {
    slug: 'file-type-identifier',
    repo: 'file-type-identifier',
    group: 'more',
    tag: 'Forensics',
    live: null,
    play: null,
    note: null,
  },
  {
    slug: 'port-scanner',
    repo: 'port-scraper',
    group: 'more',
    tag: 'Networking',
    title: 'Port Scanner',
    live: null,
    play: null,
    note: 'Not hosted publicly: a public scanner could be used against other people’s networks.',
  },
  {
    slug: 'subdomain-enumerator',
    repo: 'subdomain-enumerator',
    group: 'more',
    tag: 'Recon',
    live: null,
    play: null,
    note: 'Not hosted publicly: recon tools should only run against domains you own.',
  },
  {
    slug: 'python-snake',
    repo: 'python-snake',
    group: 'more',
    tag: 'Game · Pygame',
    title: 'Snake',
    live: null,
    play: null,
    note: null,
  },
  {
    slug: 'pong',
    repo: 'PythonPong',
    group: 'more',
    tag: 'Game · Pygame',
    title: 'Pong',
    live: null,
    play: null,
    note: null,
  },
];
