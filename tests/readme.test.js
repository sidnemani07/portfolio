import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveUrl, stripLeadingH1, renderReadme } from '../src/lib/readme.js';

const ctx = { owner: 'sidnemani07', repo: 'demo', branch: 'main' };

test('relative images point at raw.githubusercontent.com', () => {
  assert.equal(resolveUrl('docs/a.png', ctx, 'image'),
    'https://raw.githubusercontent.com/sidnemani07/demo/main/docs/a.png');
  assert.equal(resolveUrl('./docs/a.png', ctx, 'image'),
    'https://raw.githubusercontent.com/sidnemani07/demo/main/docs/a.png');
});

test('relative links point at the GitHub file view', () => {
  assert.equal(resolveUrl('build_exe.md', ctx, 'link'),
    'https://github.com/sidnemani07/demo/blob/main/build_exe.md');
});

test('absolute URLs and anchors are left alone', () => {
  for (const u of ['https://x.com/a.png', '#usage', 'mailto:a@b.c', '//cdn.x/y.js']) {
    assert.equal(resolveUrl(u, ctx, 'image'), u);
  }
});

test('first H1 is removed', () => {
  assert.equal(stripLeadingH1('# Title\n\nBody'), 'Body');
});

test('mermaid blocks become <pre class="mermaid">', () => {
  const html = renderReadme('```mermaid\nflowchart LR\n A --> B\n```', ctx);
  assert.match(html, /<pre class="mermaid">flowchart LR\n A --&gt; B<\/pre>/);
});

test('markdown image is rewritten and code is highlighted', () => {
  const html = renderReadme('![shot](docs/s.png)\n\n```python\nprint(1)\n```', ctx);
  assert.match(html, /raw\.githubusercontent\.com\/sidnemani07\/demo\/main\/docs\/s\.png/);
  assert.match(html, /hljs language-python/);
});
