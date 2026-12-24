// リンクカードに出す OGP（ogp-card の /api/ogp が返す JSON のうち使うもの）
export type Ogp = {
  title: string;
  description?: string;
  image?: string;
};

export type FetchOgp = (url: string) => Promise<Ogp | undefined>;

const isHttpUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
};

// API の答えから使える値だけを取り出す。題名がなければ使わない
export const toOgp = (data: unknown): Ogp | undefined => {
  if (typeof data !== 'object' || data === null) return undefined;
  const { title, description, image } = data as Record<string, unknown>;
  if (typeof title !== 'string' || title.trim() === '') return undefined;
  return {
    title: title.trim(),
    description:
      typeof description === 'string' && description.trim() !== ''
        ? description.trim()
        : undefined,
    image: isHttpUrl(image) ? image : undefined
  };
};

// ビルド時に OGP を取りに行く。取れないとき（オフライン・API のエラーなど）は undefined で、
// カードは URL だけで出す。取れなかった理由はビルドのログに出す（warn）。
// 同じ URL はビルドの間で 1 回だけ取りに行く
export const createOgpFetcher = (
  apiUrl: string,
  fetcher: typeof fetch = fetch,
  warn: (message: string) => void = console.warn
): FetchOgp => {
  const cache = new Map<string, Promise<Ogp | undefined>>();
  return (url) => {
    let result = cache.get(url);
    if (!result) {
      result = (async () => {
        try {
          const res = await fetcher(`${apiUrl}?url=${encodeURIComponent(url)}`, {
            headers: {
              'user-agent': 'webspaces-blog-build',
              accept: 'application/json'
            },
            signal: AbortSignal.timeout(10_000)
          });
          const body = await res.text();
          if (!res.ok) {
            warn(
              `[ogp] ${url}: HTTP ${res.status} ${body.slice(0, 120).replace(/\s+/g, ' ')}`
            );
            return undefined;
          }
          let data: unknown;
          try {
            data = JSON.parse(body);
          } catch {
            warn(
              `[ogp] ${url}: not JSON ${body.slice(0, 120).replace(/\s+/g, ' ')}`
            );
            return undefined;
          }
          const ogp = toOgp(data);
          if (!ogp) warn(`[ogp] ${url}: no title in the answer`);
          return ogp;
        } catch (error) {
          warn(
            `[ogp] ${url}: ${error instanceof Error ? error.message : String(error)}`
          );
          return undefined;
        }
      })();
      cache.set(url, result);
    }
    return result;
  };
};
