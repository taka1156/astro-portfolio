import { defineConfig } from 'vite-plus';

// Vite+ の lint・fmt はワークスペース全体でここの設定を使う。
// test は各パッケージの vite.config.ts、ビルドは各アプリ（Astro）が行う
export default defineConfig({
  lint: {
    ignorePatterns: [
      '**/dist/**',
      '**/.astro/**',
      'apps/portfolio/public/portfolio/**',
      'apps/blog/public/blog/**'
    ],
    options: {
      typeAware: true,
      typeCheck: true
    }
  },
  fmt: {
    ignorePatterns: [
      '**/dist/**',
      '**/.astro/**',
      'apps/portfolio/public/portfolio/**',
      'apps/blog/public/blog/**',
      'pnpm-lock.yaml'
    ],
    printWidth: 85,
    tabWidth: 2,
    singleQuote: true,
    semi: true,
    bracketSpacing: true,
    arrowParens: 'always',
    trailingComma: 'none'
  }
});
