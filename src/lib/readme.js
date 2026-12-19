// Turns a GitHub README (Markdown) into HTML that works on this site.
// Pure functions only, so they are easy to test (see tests/readme.test.js).

import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';

const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i; // http:, mailto:, //cdn, #anchor

/** Make a README-relative path point at GitHub. */
export function resolveUrl(url, { owner, repo, branch }, kind) {
  if (!url || ABSOLUTE.test(url)) return url;
  const clean = url.replace(/^\.\//, '').replace(/^\//, '');
  return kind === 'image'
    ? `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${clean}`
    : `https://github.com/${owner}/${repo}/blob/${branch}/${clean}`;
}

/** Drop the first "# Title" line; the page header already shows the title. */
export function stripLeadingH1(md) {
  return md.replace(/^\uFEFF?\s*#\s+[^\n]+\n+/, '');
}

export function renderReadme(markdown, ctx) {
  const marked = new Marked(
    markedHighlight({
      emptyLangClass: 'hljs',
      langPrefix: 'hljs language-',
      highlight(code, lang) {
        if (lang === 'mermaid') return code; // rendered in the browser
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
      },
    }),
  );

  marked.use({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        if (lang === 'mermaid') {
          return `<pre class="mermaid">${escapeHtml(text)}</pre>`;
        }
        return false; // use the default (highlighted) renderer
      },
    },
    walkTokens(token) {
      if (token.type === 'image') token.href = resolveUrl(token.href, ctx, 'image');
      if (token.type === 'link') token.href = resolveUrl(token.href, ctx, 'link');
    },
  });

  let html = marked.parse(stripLeadingH1(markdown));

  // Raw <img src="..."> tags written directly in the README.
  html = html.replace(/(<img\b[^>]*?\bsrc=")([^"]+)(")/gi,
    (_, a, src, b) => a + resolveUrl(src, ctx, 'image') + b);

  // Open outside links in a new tab.
  html = html.replace(/<a href="(https?:\/\/[^"]+)"/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer"');

  return html;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
