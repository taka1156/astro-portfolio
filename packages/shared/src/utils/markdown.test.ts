import { describe, expect, it } from 'vite-plus/test';
import { renderArticle } from './markdown';

// コードの色付けは shiki.test.ts で確かめるので、ここでは差し替える
const highlight = async (code: string, lang?: string) =>
  `<pre class="shiki" data-lang="${lang ?? ''}"><code>${code}</code></pre>`;

describe('renderArticle', () => {
  it('numbers h2 and h3 and builds the table of contents', async () => {
    const { html, toc } = await renderArticle(
      '# Title\n\n## はじめに\n\n### 準備 & `npm`\n\n#### 細かい話',
      { highlight }
    );
    expect(toc).toEqual([
      { id: 'section-1', text: 'はじめに', level: 2 },
      { id: 'section-2', text: '準備 & npm', level: 3 }
    ]);
    expect(html).toContain('<h2 id="section-1">はじめに</h2>');
    expect(html).toContain('<h4>細かい話</h4>');
  });

  it('treats a full-width space after ## as a heading and lists it in the table of contents', async () => {
    const { html, toc } = await renderArticle('##\u3000関連リンク', { highlight });
    expect(html).toBe('<h2 id="section-1">関連リンク</h2>\n');
    expect(toc).toEqual([{ id: 'section-1', text: '関連リンク', level: 2 }]);
  });

  it('puts idPrefix in front of the heading ids', async () => {
    const { html, toc } = await renderArticle('## a', {
      highlight,
      idPrefix: 'work-1-'
    });
    expect(html).toBe('<h2 id="work-1-1">a</h2>\n');
    expect(toc[0].id).toBe('work-1-1');
  });

  it('starts the numbering again for each article', async () => {
    await renderArticle('## a', { highlight });
    const { toc } = await renderArticle('## b', { highlight });
    expect(toc[0].id).toBe('section-1');
  });

  it('highlights code blocks with the language', async () => {
    const { html } = await renderArticle('```ts\nconst a = 1;\n```', { highlight });
    expect(html).toContain(
      '<pre class="shiki" data-lang="ts"><code>const a = 1;</code></pre>'
    );
  });

  it('renders GFM alerts, details and tables', async () => {
    const { html } = await renderArticle(
      '> [!WARNING]\n> 注意\n\n:::details 開く\n中身\n:::\n\n| a | b |\n| - | - |\n| 1 | 2 |',
      { highlight }
    );
    expect(html).toContain('markdown-alert markdown-alert-warning');
    expect(html).toContain('<summary>開く</summary>');
    expect(html).toContain('<table>');
  });

  it('turns a URL alone in a paragraph into a link card', async () => {
    const { html } = await renderArticle('https://example.com', {
      highlight,
      ogpOrigin: 'https://ogp.example'
    });
    expect(html).toContain(
      '<mk-link-card layout="auto" href="https://example.com" ogp-origin="https://ogp.example">https://example.com'
    );
  });

  it('keeps single line breaks as <br>', async () => {
    const { html } = await renderArticle('a\nb', { highlight });
    expect(html).toBe('<p>a<br>b</p>\n');
  });
});
