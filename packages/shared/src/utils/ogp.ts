// リンクカードに出す OGP。ビルド時に MonoKit の OGP API（mono-kit.taka1156.site/api/ogp）から読む。
// リンク先のページを読んで meta を取り出すのは MonoKit 側の仕事で、ここでは返ってきた値を
// カードの値にするだけ。大きいカードにするか小さいカードにするかは MonoKit の mk-link-card
// （layout="auto"）が card-type と画像の大きさから決める
export type Ogp = {
  title: string;
  description?: string;
  image?: string;
  // twitter:card（summary_large_image なら大きいカード）
  cardType?: string;
  // 画像の幅と高さ。MonoKit の API は返さないので、そのときは mk-link-card が読み込んだ画像の大きさを見る
  imageWidth?: number;
  imageHeight?: number;
};

export type FetchOgp = (url: string) => Promise<Ogp | undefined>;

export const MONO_KIT_OGP_API = 'https://mono-kit.taka1156.site/api/ogp';

const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;

const httpUrl = (value: unknown): string | undefined => {
  const raw = text(value);
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
};

// API が返した JSON（title・description・image・url・cardType）をカードの値にする。題名がなければ使わない
export const toOgp = (data: unknown): Ogp | undefined => {
  if (typeof data !== 'object' || data === null) return undefined;
  const record = data as Record<string, unknown>;
  const title = text(record.title);
  if (!title) return undefined;
  return {
    title,
    description: text(record.description),
    image: httpUrl(record.image),
    cardType: text(record.cardType)
  };
};

// ビルド時に MonoKit の OGP API に URL を渡して OGP を作る。取れないとき（オフライン・API のエラーなど）は
// undefined で、カードは URL だけで出す。取れなかった理由はビルドのログに [ogp] で出す。
// 同じ URL はビルドの間で 1 回だけ問い合わせる
export const createOgpFetcher = ({
  endpoint = MONO_KIT_OGP_API,
  fetcher = fetch,
  warn = console.warn
}: {
  endpoint?: string;
  fetcher?: typeof fetch;
  warn?: (message: string) => void;
} = {}): FetchOgp => {
  const cache = new Map<string, Promise<Ogp | undefined>>();

  const load = async (url: string): Promise<Ogp | undefined> => {
    try {
      const api = new URL(endpoint);
      api.searchParams.set('url', url);
      const res = await fetcher(api, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(15_000)
      });
      const body: unknown = await res.json().catch(() => undefined);
      if (!res.ok) {
        const message = text((body as { message?: unknown } | undefined)?.message);
        warn(`[ogp] ${url}: HTTP ${res.status}${message ? ` ${message}` : ''}`);
        return undefined;
      }
      const ogp = toOgp(body);
      if (!ogp) warn(`[ogp] ${url}: no title in the API response`);
      return ogp;
    } catch (error) {
      warn(
        `[ogp] ${url}: ${error instanceof Error ? error.message : String(error)}`
      );
      return undefined;
    }
  };

  return (url) => {
    let result = cache.get(url);
    if (!result) {
      result = load(url);
      cache.set(url, result);
    }
    return result;
  };
};
