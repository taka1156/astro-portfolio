import { defineConfig } from 'vite-plus';

// test の設定。lint・fmt はリポジトリ直下の vite.config.ts、ビルドは Astro（astro.config.mjs）が行う
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts']
  }
});
