import { describe, expect, it, vi } from 'vite-plus/test';
import { fetchVersion, versionOf, withVersion } from './assetVersion';

describe('versionOf', () => {
  it('returns the first 12 hex digits of the SHA-256', () => {
    expect(versionOf('abc')).toBe('ba7816bf8f01');
  });

  it('changes when the content changes', () => {
    expect(versionOf('a')).not.toBe(versionOf('b'));
  });
});

describe('withVersion', () => {
  it('adds the version as a query', () => {
    expect(withVersion('https://example.com/cp/a.js', 'v1')).toBe(
      'https://example.com/cp/a.js?v=v1'
    );
  });

  it('appends to an existing query', () => {
    expect(withVersion('https://example.com/a.js?x=1', 'v1')).toBe(
      'https://example.com/a.js?x=1&v=v1'
    );
  });

  it('leaves the URL as is without a version', () => {
    expect(withVersion('https://example.com/a.js', undefined)).toBe(
      'https://example.com/a.js'
    );
  });
});

describe('fetchVersion', () => {
  it('hashes the fetched body', async () => {
    const fetcher = vi.fn(async () => new Response('abc'));
    expect(await fetchVersion('https://example.com/a.js', fetcher)).toBe(
      'ba7816bf8f01'
    );
  });

  it('returns undefined for a non-OK response', async () => {
    const fetcher = vi.fn(async () => new Response('x', { status: 404 }));
    expect(await fetchVersion('https://example.com/a.js', fetcher)).toBeUndefined();
  });

  it('returns undefined when the fetch fails', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('offline');
    });
    expect(await fetchVersion('https://example.com/a.js', fetcher)).toBeUndefined();
  });
});
