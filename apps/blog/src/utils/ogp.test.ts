import { describe, expect, it } from 'vite-plus/test';
import { createOgpFetcher, toOgp } from './ogp';

describe('toOgp', () => {
  it('keeps the title, description and an http(s) image', () => {
    expect(
      toOgp({
        title: ' Example ',
        description: 'desc',
        image: 'https://example.com/ogp.png',
        url: 'https://example.com'
      })
    ).toEqual({
      title: 'Example',
      description: 'desc',
      image: 'https://example.com/ogp.png'
    });
  });

  it('drops an empty description and an image that is not http(s)', () => {
    expect(
      toOgp({ title: 'T', description: ' ', image: 'javascript:alert(1)' })
    ).toEqual({
      title: 'T',
      description: undefined,
      image: undefined
    });
  });

  it.each([undefined, null, {}, { title: '' }, { title: 1 }])(
    'returns undefined without a title (%j)',
    (data) => {
      expect(toOgp(data)).toBeUndefined();
    }
  );
});

describe('createOgpFetcher', () => {
  it('asks the API with the URL encoded and fetches each URL once', async () => {
    const calls: string[] = [];
    const fetcher = (async (input: RequestInfo | URL) => {
      calls.push(input instanceof Request ? input.url : input.toString());
      return new Response(JSON.stringify({ title: 'Example' }));
    }) as typeof fetch;
    const fetchOgp = createOgpFetcher('https://ogp.example/api/ogp', fetcher);

    expect(await fetchOgp('https://example.com/?a=1')).toEqual({
      title: 'Example',
      description: undefined,
      image: undefined
    });
    await fetchOgp('https://example.com/?a=1');
    expect(calls).toEqual([
      'https://ogp.example/api/ogp?url=https%3A%2F%2Fexample.com%2F%3Fa%3D1'
    ]);
  });

  it('returns undefined when the API answers an error or cannot be reached', async () => {
    const failing = createOgpFetcher(
      'https://ogp.example/api/ogp',
      (async () => new Response('{}', { status: 502 })) as typeof fetch
    );
    const offline = createOgpFetcher('https://ogp.example/api/ogp', (async () => {
      throw new Error('offline');
    }) as typeof fetch);
    expect(await failing('https://example.com')).toBeUndefined();
    expect(await offline('https://example.com')).toBeUndefined();
  });
});
