import { describe, expect, it } from 'vite-plus/test';
import { MONO_KIT_OGP_API, createOgpFetcher, toOgp } from './ogp';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  });

describe('toOgp', () => {
  it('takes the title, description, image and card type from the API response', () => {
    expect(
      toOgp({
        title: ' Example & Co ',
        description: 'desc',
        image: 'https://example.com/ogp.png',
        url: 'https://example.com/a/',
        cardType: 'summary_large_image',
        error: ''
      })
    ).toEqual({
      title: 'Example & Co',
      description: 'desc',
      image: 'https://example.com/ogp.png',
      cardType: 'summary_large_image'
    });
  });

  it('drops an empty description and an image that is not http(s)', () => {
    expect(
      toOgp({
        title: 'T',
        description: ' ',
        image: 'javascript:alert(1)',
        cardType: ''
      })
    ).toEqual({
      title: 'T',
      description: undefined,
      image: undefined,
      cardType: undefined
    });
  });

  it.each([undefined, null, 'x', {}, { title: '' }, { title: '  ' }, { title: 1 }])(
    'returns undefined without a title (%j)',
    (data) => {
      expect(toOgp(data)).toBeUndefined();
    }
  );
});

describe('createOgpFetcher', () => {
  it('asks the MonoKit API once per URL, passing the URL as a query parameter', async () => {
    const calls: string[] = [];
    const fetcher = (async (input: RequestInfo | URL) => {
      calls.push(input instanceof Request ? input.url : input.toString());
      return json({ title: 'Example', cardType: 'summary' });
    }) as typeof fetch;
    const fetchOgp = createOgpFetcher({ fetcher });

    expect(await fetchOgp('https://example.com/?a=1&b=2')).toEqual({
      title: 'Example',
      description: undefined,
      image: undefined,
      cardType: 'summary'
    });
    await fetchOgp('https://example.com/?a=1&b=2');
    expect(calls).toEqual([
      `${MONO_KIT_OGP_API}?url=${encodeURIComponent('https://example.com/?a=1&b=2')}`
    ]);
  });

  it('uses another endpoint when given one', async () => {
    const calls: string[] = [];
    const fetchOgp = createOgpFetcher({
      endpoint: 'https://ogp.example/api',
      fetcher: (async (input: RequestInfo | URL) => {
        calls.push(input instanceof Request ? input.url : input.toString());
        return json({ title: 'T' });
      }) as typeof fetch
    });

    await fetchOgp('https://a.example/');
    expect(calls).toEqual([
      `https://ogp.example/api?url=${encodeURIComponent('https://a.example/')}`
    ]);
  });

  it('returns undefined and says why when the API cannot give the OGP', async () => {
    const warnings: string[] = [];
    const warn = (message: string) => warnings.push(message);
    const failing = createOgpFetcher({
      fetcher: (async () =>
        json(
          { status: 'error', message: 'failed to fetch metadata' },
          502
        )) as typeof fetch,
      warn
    });
    const blocked = createOgpFetcher({
      fetcher: (async () =>
        new Response('<html>challenge</html>', { status: 403 })) as typeof fetch,
      warn
    });
    const offline = createOgpFetcher({
      fetcher: (async () => {
        throw new Error('offline');
      }) as typeof fetch,
      warn
    });
    const untitled = createOgpFetcher({
      fetcher: (async () => json({ description: 'd' })) as typeof fetch,
      warn
    });

    expect(await failing('https://a.example')).toBeUndefined();
    expect(await blocked('https://b.example')).toBeUndefined();
    expect(await offline('https://c.example')).toBeUndefined();
    expect(await untitled('https://d.example')).toBeUndefined();
    expect(warnings).toEqual([
      '[ogp] https://a.example: HTTP 502 failed to fetch metadata',
      '[ogp] https://b.example: HTTP 403',
      '[ogp] https://c.example: offline',
      '[ogp] https://d.example: no title in the API response'
    ]);
  });
});
