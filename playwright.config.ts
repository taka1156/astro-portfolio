import { defineConfig, devices } from '@playwright/test';

// 書き出したブログとポートフォリオ（astro preview）の見た目の差分テスト。
// 書き出しは pnpm test:visual が先に行う（tests/visual/fixtures/ のサンプルを public/ に置いてから pnpm build）。
// 基準画像は CI と同じ Playwright 公式の Docker イメージで撮る（フォントと描画を揃える。README を参照）
export default defineConfig({
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}-{projectName}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide' }
  },
  use: {
    ...devices['Desktop Chrome'],
    deviceScaleFactor: 1
  },
  webServer: [
    {
      command: 'pnpm --filter blog preview --port 4321 --strictPort',
      url: 'http://localhost:4321',
      reuseExistingServer: !process.env.CI
    },
    {
      command: 'pnpm --filter portfolio preview --port 4322 --strictPort',
      url: 'http://localhost:4322',
      reuseExistingServer: !process.env.CI
    }
  ],
  // PC は記事の目次が本文の横に出る幅（901px 以上）、SP は iPhone の幅
  projects: [
    { name: 'pc', use: { viewport: { width: 1280, height: 800 } } },
    {
      name: 'sp',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
    }
  ]
});
