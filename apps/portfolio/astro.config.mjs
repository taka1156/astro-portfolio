import { defineConfig } from 'astro/config';

// 静的に書き出し、Cloudflare Workers の Static Assets で配信する
export default defineConfig({
  output: 'static'
});
