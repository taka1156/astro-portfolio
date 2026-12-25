import { test, expect } from '@playwright/test';

// ブログとポートフォリオの各ページを、ライトとダークで画面全体を撮る（PC・SP は playwright.config.ts の projects）。
// 記事・制作物は tests/visual/fixtures/ のサンプル。外から読むもの（リンクカードの OGP、GitHub の草）は
// 固定の中身に差し替え、MonoKit の配布物（tokens.css・components.js）だけは本物を読む

const BLOG = 'http://localhost:4321';
const PORTFOLIO = 'http://localhost:4322';

const pages = [
  { name: 'blog-top', url: `${BLOG}/` },
  { name: 'blog-article', url: `${BLOG}/article/sample-go/` },
  { name: 'blog-categories', url: `${BLOG}/categories/` },
  { name: 'blog-tags', url: `${BLOG}/tags/` },
  { name: 'portfolio-top', url: `${PORTFOLIO}/` }
];

// リンクカードの OGP 画像の代わり（1200 x 630 の灰色の画像）。mk-link-card は http・https の画像しか使わないので、
// この URL を返す
const OGP_IMAGE_URL = 'https://example.com/visual-test-ogp.svg';
const OGP_IMAGE_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='630'><rect width='1200' height='630' fill='#888'/></svg>";

// GitHub の草（日ごとに変わる）の代わり
const CHART_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='663' height='104'><rect width='663' height='104' fill='#9be9a8'/></svg>";

for (const theme of ['light', 'dark'] as const) {
  for (const p of pages) {
    test(`${p.name} (${theme})`, async ({ page }) => {
      await page.route('https://mono-kit.taka1156.site/api/ogp?**', (route) =>
        route.fulfill({
          json: {
            title: 'Example Domain',
            description: 'リンクカードの説明のサンプル',
            image: OGP_IMAGE_URL,
            url: 'https://example.com/',
            cardType: 'summary_large_image'
          }
        })
      );
      await page.route(OGP_IMAGE_URL, (route) =>
        route.fulfill({ contentType: 'image/svg+xml', body: OGP_IMAGE_SVG })
      );
      await page.route('https://ghchart.rshah.org/**', (route) =>
        route.fulfill({ contentType: 'image/svg+xml', body: CHART_SVG })
      );
      // サイトの head のスクリプトが読む値：テーマを決め、スプラッシュを出さない
      await page.addInitScript((t) => {
        localStorage.setItem('theme', t);
        localStorage.setItem('animation', 'false');
      }, theme);

      await page.goto(p.url);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      // MonoKit の部品が読めていないときは、崩れた画面を基準にしないように落とす
      await page.waitForFunction(
        () => customElements.get('mk-heading') !== undefined
      );
      await page.evaluate(async () => {
        const tags = new Set(
          [...document.querySelectorAll('*')]
            .map((el) => el.localName)
            .filter((name) => name.startsWith('mk-'))
        );
        await Promise.all([...tags].map((name) => customElements.whenDefined(name)));
      });
      // リンクカードが OGP を読み終えるのを待つ
      await page.waitForFunction(() =>
        [...document.querySelectorAll('mk-link-card')].every(
          (card) => !card.shadowRoot?.querySelector('[aria-busy]')
        )
      );
      // 画面全体を撮るので、loading="lazy" の画像も先に読む
      await page.evaluate(async () => {
        const images = [...document.querySelectorAll('img')];
        for (const img of images) img.loading = 'eager';
        await Promise.all(
          images
            .filter((img) => !img.complete)
            .map(
              (img) =>
                new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                })
            )
        );
        await document.fonts.ready;
      });
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${p.name}-${theme}.png`, {
        fullPage: true
      });
    });
  }
}
