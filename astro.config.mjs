import { defineConfig } from 'astro/config';

// Static site built by Node.js. server.js serves it on Railway at sidnemani.com.
export default defineConfig({
  site: 'https://sidnemani.com',
  output: 'static',
  trailingSlash: 'always',
});
