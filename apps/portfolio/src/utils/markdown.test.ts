import { describe, expect, it } from 'vite-plus/test';
import { renderMarkdown } from './markdown';

const noOgp = async () => undefined;

describe('renderMarkdown', () => {
  it('renders headings and links', async () => {
    expect(
      await renderMarkdown('## 概要\n[GitHub](https://example.com/)', noOgp)
    ).toBe('<h2>概要</h2>\n<p><a href="https://example.com/">GitHub</a></p>\n');
  });

  it('renders a heading written with a full-width space after ##', async () => {
    expect(await renderMarkdown('##\u3000関連リンク', noOgp)).toBe(
      '<h2>関連リンク</h2>\n'
    );
  });

  it('turns single line breaks into <br>', async () => {
    expect(await renderMarkdown('a\nb', noOgp)).toBe('<p>a<br>b</p>\n');
  });

  it('renders GFM tables', async () => {
    expect(await renderMarkdown('| a |\n| - |\n| 1 |', noOgp)).toContain('<table>');
  });

  it('renders a URL-only paragraph as a mk-link-card with the OGP of the page', async () => {
    const html = await renderMarkdown('https://github.com/taka1156', async () => ({
      title: 'taka1156 - Overview',
      cardType: 'summary'
    }));
    expect(html).toContain(
      '<mk-link-card layout="auto" card-type="summary" href="https://github.com/taka1156">taka1156 - Overview'
    );
  });

  it('returns an empty string for empty input', async () => {
    expect(await renderMarkdown('', noOgp)).toBe('');
  });
});
