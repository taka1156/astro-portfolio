import { describe, expect, it } from 'vite-plus/test';
import { createOgpFetcher, parsePageMeta, toOgp } from './ogp';

const page = (head: string) =>
  `<!doctype html><html><head>${head}</head><body></body></html>`;

describe('parsePageMeta', () => {
  it('reads og, twitter and the image size', () => {
    expect(
      parsePageMeta(
        page(`
          <meta property="og:title" content="Example &amp; Co">
          <meta property="og:description" content="desc">
          <meta property="og:image" content="/ogp.png">
          <meta property="og:image:width" content="1200">
          <meta property="og:image:height" content="630">
          <meta name="twitter:card" content="summary_large_image">`),
        'https://example.com/a/'
      )
    ).toEqual({
      title: 'Example & Co',
      description: 'desc',
      image: 'https://example.com/ogp.png',
      cardType: 'summary_large_image',
      imageWidth: 1200,
      imageHeight: 630
    });
  });

  it('falls back to twitter, the title tag and the description meta', () => {
    expect(
      parsePageMeta(
        page(`<title>Page</title><meta name="description" content='d'>
          <meta name="twitter:image" content="https://cdn.example/i.jpg">`),
        'https://example.com/'
      )
    ).toMatchObject({
      title: 'Page',
      description: 'd',
      image: 'https://cdn.example/i.jpg',
      cardType: undefined,
      imageWidth: undefined
    });
  });

  it('uses the size only when both width and height are there', () => {
    const meta = parsePageMeta(
      page(
        `<meta property="og:image" content="https://e.x/i.png"><meta property="og:image:width" content="600">`
      ),
      'https://e.x/'
    );
    expect(meta.imageWidth).toBeUndefined();
    expect(meta.imageHeight).toBeUndefined();
  });

  it('drops an image that is not http(s) and ignores meta in the body', () => {
    const meta = parsePageMeta(
      `<head><meta property="og:image" content="javascript:alert(1)"></head><body><meta property="og:title" content="no"></body>`,
      'https://e.x/'
    );
    expect(meta.image).toBeUndefined();
    expect(meta.title).toBeUndefined();
  });
});

describe('toOgp', () => {
  it('trims the title and drops an empty description', () => {
    expect(toOgp({ title: ' T ', description: ' ', cardType: 'summary' })).toEqual({
      title: 'T',
      description: undefined,
      image: undefined,
      cardType: 'summary',
      imageWidth: undefined,
      imageHeight: undefined
    });
  });

  it.each([{}, { title: '' }, { title: '  ' }])(
    'returns undefined without a title (%j)',
    (meta) => {
      expect(toOgp(meta)).toBeUndefined();
    }
  );
});

describe('createOgpFetcher', () => {
  it('reads the linked page once per URL', async () => {
    const calls: string[] = [];
    const fetcher = (async (input: RequestInfo | URL) => {
      calls.push(input instanceof Request ? input.url : input.toString());
      return new Response(page('<meta property="og:title" content="Example">'));
    }) as typeof fetch;
    const fetchOgp = createOgpFetcher({ fetcher });

    expect(await fetchOgp('https://example.com/?a=1')).toMatchObject({
      title: 'Example'
    });
    await fetchOgp('https://example.com/?a=1');
    expect(calls).toEqual(['https://example.com/?a=1']);
  });

  it('returns undefined and says why when the page cannot be read', async () => {
    const warnings: string[] = [];
    const warn = (message: string) => warnings.push(message);
    const failing = createOgpFetcher({
      fetcher: (async () => new Response('denied', { status: 403 })) as typeof fetch,
      warn
    });
    const offline = createOgpFetcher({
      fetcher: (async () => {
        throw new Error('offline');
      }) as typeof fetch,
      warn
    });
    const untitled = createOgpFetcher({
      fetcher: (async () => new Response(page(''))) as typeof fetch,
      warn
    });

    expect(await failing('https://a.example')).toBeUndefined();
    expect(await offline('https://b.example')).toBeUndefined();
    expect(await untitled('https://c.example')).toBeUndefined();
    expect(warnings).toEqual([
      '[ogp] https://a.example: HTTP 403',
      '[ogp] https://b.example: offline',
      '[ogp] https://c.example: no title on the page'
    ]);
  });
});
