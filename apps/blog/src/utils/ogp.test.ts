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

  it('returns undefined and says why when the API fails', async () => {
    const warnings: string[] = [];
    const warn = (message: string) => warnings.push(message);
    const failing = createOgpFetcher(
      'https://ogp.example/api/ogp',
      (async () =>
        new Response('<html>Just a moment...</html>', {
          status: 403
        })) as typeof fetch,
      warn
    );
    const offline = createOgpFetcher(
      'https://ogp.example/api/ogp',
      (async () => {
        throw new Error('offline');
      }) as typeof fetch,
      warn
    );
    const notJson = createOgpFetcher(
      'https://ogp.example/api/ogp',
      (async () => new Response('<html></html>')) as typeof fetch,
      warn
    );
    expect(await failing('https://example.com/a')).toBeUndefined();
    expect(await offline('https://example.com/b')).toBeUndefined();
    expect(await notJson('https://example.com/c')).toBeUndefined();
    expect(warnings).toEqual([
      '[ogp] https://example.com/a: HTTP 403 <html>Just a moment...</html>',
      '[ogp] https://example.com/b: offline',
      '[ogp] https://example.com/c: not JSON <html></html>'
    ]);
  });

  it('sends a user agent and asks for JSON', async () => {
    let headers: Headers | undefined;
    const fetcher = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      headers = new Headers(init?.headers);
      return new Response(JSON.stringify({ title: 'T' }));
    }) as typeof fetch;
    await createOgpFetcher(
      'https://ogp.example/api/ogp',
      fetcher
    )('https://example.com');
    expect(headers?.get('user-agent')).toBe('webspaces-blog-build');
    expect(headers?.get('accept')).toBe('application/json');
  });
});
