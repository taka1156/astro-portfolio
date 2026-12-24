import { Marked } from 'marked';
import { describe, expect, it } from 'vite-plus/test';
import { markedOgpCard } from './markedOgpCard';

const render = (md: string) =>
  new Marked().use(markedOgpCard('https://ogp.example.com/api/ogp')).parse(md, {
    async: false
  });

const card = (url: string) =>
  `<div class="ogp-embed"><ogp-card backend-url="https://ogp.example.com/api/ogp" url="${url}"></ogp-card></div>\n`;

describe('markedOgpCard', () => {
  it('turns a URL-only paragraph into an ogp-card', () => {
    expect(render('https://example.com/')).toBe(card('https://example.com/'));
  });

  it('turns each URL paragraph between blank lines into its own card', () => {
    expect(
      render('## Links\n\nhttps://a.example.com/\n\nhttps://b.example.com/')
    ).toBe(
      `<h2>Links</h2>\n${card('https://a.example.com/')}${card('https://b.example.com/')}`
    );
  });

  it('leaves a URL inside a sentence as a link', () => {
    expect(render('see https://example.com/ here')).toBe(
      '<p>see <a href="https://example.com/">https://example.com/</a> here</p>\n'
    );
  });

  it('escapes quotes in the URL attribute', () => {
    expect(render('https://example.com/?q="x"')).toBe(
      card('https://example.com/?q=&quot;x&quot;')
    );
  });
});
