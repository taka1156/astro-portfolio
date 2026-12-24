import { defineConfig } from 'astro/config';

// 静的に書き出し、Cloudflare Workers の Static Assets で配信する
export default defineConfig({
  // og:url・og:image を絶対 URL にするのに使う（ブログの PORTFOLIO_URL と同じ）
  site: 'https://www.taka1156.site',
  output: 'static'
});
