import { createHash } from 'node:crypto';

// 中身のハッシュを ?v= に付け、配布物が変わったらブラウザが古いキャッシュを使わないようにする
export const versionOf = (content: string | Uint8Array): string =>
  createHash('sha256').update(content).digest('hex').slice(0, 12);

export const withVersion = (url: string, version: string | undefined): string =>
  version ? `${url}${url.includes('?') ? '&' : '?'}v=${version}` : url;

// ビルド時に配布物を取得してハッシュを出す。取れないとき（オフラインなど）は undefined
export const fetchVersion = async (
  url: string,
  fetcher: typeof fetch = fetch
): Promise<string | undefined> => {
  try {
    const res = await fetcher(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return undefined;
    return versionOf(new Uint8Array(await res.arrayBuffer()));
  } catch {
    return undefined;
  }
};
