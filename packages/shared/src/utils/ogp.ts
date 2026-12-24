// リンクカードに出す OGP。リンク先のページの meta をビルド時に読んで作る。
// 大きいカードにするか小さいカードにするかは MonoKit の mk-link-card（layout="auto"）が
// card-type と画像の大きさから決めるので、ここでは読んだ値をそのまま渡す
export type Ogp = {
  title: string;
  description?: string;
  image?: string;
  // twitter:card（summary_large_image なら大きいカード）
  cardType?: string;
  // og:image:width / og:image:height。ないときは mk-link-card が読み込んだ画像の大きさを見る
  imageWidth?: number;
  imageHeight?: number;
};

export type FetchOgp = (url: string) => Promise<Ogp | undefined>;

// ページから読んだままの値（題名がないこともある）
export type PageMeta = Partial<Ogp>;

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' '
};

const decodeEntities = (text: string): string =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name: string) => {
    if (name[0] === '#') {
      const code =
        name[1] === 'x' || name[1] === 'X'
          ? Number.parseInt(name.slice(2), 16)
          : Number.parseInt(name.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    return ENTITIES[name.toLowerCase()] ?? match;
  });

const attr = (tag: string, name: string): string | undefined => {
  const match = new RegExp(
    `\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`,
    'i'
  ).exec(tag);
  if (!match) return undefined;
  return decodeEntities(match[2] ?? match[3] ?? match[4] ?? '').trim();
};

const toSize = (value: string | undefined): number | undefined => {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

const toHttpUrl = (value: string | undefined, base: string): string | undefined => {
  if (!value) return undefined;
  try {
    const url = new URL(value, base);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
};

// HTML の head の meta（og:* と twitter:*）と title を読む。og を先に見る
export const parsePageMeta = (html: string, pageUrl: string): PageMeta => {
  const end = html.search(/<\/head>/i);
  const head = end === -1 ? html : html.slice(0, end);
  const meta = new Map<string, string>();
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const key = (attr(tag, 'property') ?? attr(tag, 'name'))?.toLowerCase();
    const content = attr(tag, 'content');
    if (key && content && !meta.has(key)) meta.set(key, content);
  }
  const titleTag = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)?.[1];
  const pick = (...keys: string[]) =>
    keys
      .map((key) => meta.get(key))
      .find((value) => value !== undefined && value !== '');

  const image = toHttpUrl(
    pick('og:image', 'og:image:url', 'twitter:image'),
    pageUrl
  );
  const imageWidth = toSize(pick('og:image:width'));
  const imageHeight = toSize(pick('og:image:height'));
  const hasSize =
    image !== undefined && imageWidth !== undefined && imageHeight !== undefined;
  return {
    title:
      pick('og:title', 'twitter:title') ??
      (titleTag && decodeEntities(titleTag).trim()),
    description: pick('og:description', 'twitter:description', 'description'),
    image,
    cardType: pick('twitter:card'),
    // 幅と高さは両方そろって画像があるときだけ使う
    imageWidth: hasSize ? imageWidth : undefined,
    imageHeight: hasSize ? imageHeight : undefined
  };
};

// 読んだ値をカードの値にする。題名がなければ使わない
export const toOgp = (meta: PageMeta): Ogp | undefined => {
  const title = meta.title?.trim();
  if (!title) return undefined;
  return {
    title,
    description: meta.description?.trim() || undefined,
    image: meta.image,
    cardType: meta.cardType,
    imageWidth: meta.imageWidth,
    imageHeight: meta.imageHeight
  };
};

const USER_AGENT =
  'Mozilla/5.0 (compatible; webspaces-build; +https://github.com/taka1156/webspaces)';

// ビルド時にリンク先のページを読んで OGP を作る。取れないとき（オフライン・ページのエラーなど）は
// undefined で、カードは URL だけで出す。取れなかった理由はビルドのログに [ogp] で出す。
// 同じ URL はビルドの間で 1 回だけ読む
export const createOgpFetcher = ({
  fetcher = fetch,
  warn = console.warn
}: {
  fetcher?: typeof fetch;
  warn?: (message: string) => void;
} = {}): FetchOgp => {
  const cache = new Map<string, Promise<Ogp | undefined>>();

  const load = async (url: string): Promise<Ogp | undefined> => {
    try {
      const res = await fetcher(url, {
        headers: {
          'user-agent': USER_AGENT,
          accept: 'text/html,application/xhtml+xml'
        },
        signal: AbortSignal.timeout(10_000)
      });
      if (!res.ok) {
        warn(`[ogp] ${url}: HTTP ${res.status}`);
        return undefined;
      }
      const ogp = toOgp(parsePageMeta(await res.text(), res.url || url));
      if (!ogp) warn(`[ogp] ${url}: no title on the page`);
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
