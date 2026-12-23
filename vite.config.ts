import { defineConfig } from 'vite-plus';

// Vite+ の設定（lint・fmt・test）。ビルドは Astro（astro.config.mjs）が行う
export default defineConfig({
  lint: {
    ignorePatterns: ['dist/**', '.astro/**', 'public/portfolio/**'],
    options: {
      typeAware: true,
      typeCheck: true
    }
  },
  fmt: {
    ignorePatterns: [
      'dist/**',
      '.astro/**',
      'public/portfolio/**',
      'pnpm-lock.yaml'
    ],
    printWidth: 85,
    tabWidth: 2,
    singleQuote: true,
    semi: true,
    bracketSpacing: true,
    arrowParens: 'always',
    trailingComma: 'none'
  },
  test: {
    include: ['src/**/*.test.ts']
  }
});
