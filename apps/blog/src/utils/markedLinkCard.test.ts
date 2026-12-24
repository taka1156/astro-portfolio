import { Marked } from 'marked';
import { describe, expect, it } from 'vite-plus/test';
import { markedLinkCard, renderLinkCard } from './markedLinkCard';

describe('renderLinkCard', () => {
  it('shows the OGP title, description, image and host', () => {
    expect(
      renderLinkCard('https://example.com/a', {
        title: 'Title',
        description: 'Desc',
        image: 'https://example.com/i.png'
      })
    ).toBe(
      '<mk-link-card href="https://example.com/a"><img slot="image" src="https://example.com/i.png" alt="" loading="lazy">Title<span slot="description">Desc</span><span slot="url">example.com</span></mk-link-card>\n'
    );
  });

  it('shows the URL as the title when there is no OGP', () => {
    expect(renderLinkCard('https://example.com/a', undefined)).toBe(
      '<mk-link-card href="https://example.com/a">https://example.com/a<span slot="url">example.com</span></mk-link-card>\n'
    );
  });

  it('escapes the values', () => {
    const html = renderLinkCard('https://example.com/?q="x"', { title: '<b>' });
    expect(html).toContain('href="https://example.com/?q=&quot;x&quot;"');
    expect(html).toContain('&lt;b&gt;');
  });
});

describe('markedLinkCard', () => {
  const parse = (md: string, fetchOgp = async () => ({ title: 'OGP' })) =>
    new Marked({ async: true }).use(markedLinkCard(fetchOgp)).parse(md);

  it('turns a URL alone in a paragraph into a card with the fetched OGP', async () => {
    const html = await parse('intro\n\nhttps://example.com\n\noutro');
    expect(html).toContain('<mk-link-card href="https://example.com">OGP');
    expect(html).toContain('<p>intro</p>');
  });

  it('leaves a URL inside a sentence as a link', async () => {
    const html = await parse('see https://example.com now');
    expect(html).not.toContain('mk-link-card');
  });
});
