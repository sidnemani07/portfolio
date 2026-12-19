import { defineConfig } from 'astro/config';

// Static site. Built by Node.js, served by GitHub Pages at sidnemani.com.
export default defineConfig({
  site: 'https://sidnemani.com',
  output: 'static',
  trailingSlash: 'always',
});
