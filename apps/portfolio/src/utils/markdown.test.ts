import { describe, expect, it } from 'vite-plus/test';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders headings and links', () => {
    expect(renderMarkdown('## 概要\n[GitHub](https://example.com/)')).toBe(
      '<h2>概要</h2>\n<p><a href="https://example.com/">GitHub</a></p>\n'
    );
  });

  it('turns single line breaks into <br>', () => {
    expect(renderMarkdown('a\nb')).toBe('<p>a<br>b</p>\n');
  });

  it('renders GFM tables', () => {
    expect(renderMarkdown('| a |\n| - |\n| 1 |')).toContain('<table>');
  });

  it('renders a URL-only paragraph as an ogp-card', () => {
    expect(renderMarkdown('https://github.com/taka1156')).toContain(
      '<ogp-card backend-url="https://ogp.taka1156.site/api/ogp" url="https://github.com/taka1156">'
    );
  });

  it('returns an empty string for empty input', () => {
    expect(renderMarkdown('')).toBe('');
  });
});
