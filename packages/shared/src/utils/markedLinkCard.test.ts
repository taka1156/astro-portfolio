import { Marked } from 'marked';
import { describe, expect, it } from 'vite-plus/test';
import { markedLinkCard, renderLinkCard } from './markedLinkCard';

describe('renderLinkCard', () => {
  it('writes the URL and host, and lets mk-link-card read the OGP from ogp-origin', () => {
    expect(renderLinkCard('https://example.com/a', 'https://ogp.example')).toBe(
      '<mk-link-card layout="auto" href="https://example.com/a" ogp-origin="https://ogp.example">https://example.com/a<span slot="url">example.com</span></mk-link-card>\n'
    );
  });

  it('leaves out ogp-origin when no origin is given', () => {
    expect(renderLinkCard('https://example.com/a')).toBe(
      '<mk-link-card layout="auto" href="https://example.com/a">https://example.com/a<span slot="url">example.com</span></mk-link-card>\n'
    );
  });

  it('escapes the values', () => {
    const html = renderLinkCard(
      'https://example.com/?q="<x>"',
      'https://o.example/"'
    );
    expect(html).toContain('href="https://example.com/?q=&quot;&lt;x&gt;&quot;"');
    expect(html).toContain('ogp-origin="https://o.example/&quot;"');
    expect(html).not.toContain('<x>');
  });
});

describe('markedLinkCard', () => {
  const parse = (md: string) =>
    new Marked({ async: true }).use(markedLinkCard('https://ogp.example')).parse(md);

  it('turns a URL alone in a paragraph into a card that reads its OGP from ogp-origin', async () => {
    const html = await parse('intro\n\nhttps://example.com\n\noutro');
    expect(html).toContain(
      '<mk-link-card layout="auto" href="https://example.com" ogp-origin="https://ogp.example">https://example.com'
    );
    expect(html).toContain('<p>intro</p>');
  });

  it('leaves a URL inside a sentence as a link', async () => {
    const html = await parse('see https://example.com now');
    expect(html).not.toContain('mk-link-card');
  });
});
