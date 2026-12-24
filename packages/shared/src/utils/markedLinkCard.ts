import type { MarkedExtension, Tokens } from 'marked';
import type { FetchOgp, Ogp } from './ogp';

// 前後が空行の URL だけの段落を mk-link-card にする（旧ブログの markedOGPEmbed と同じ見つけ方）。
// OGP はビルド時に取りに行き、取れないときは URL だけのカードにする
interface LinkCardToken extends Tokens.Generic {
  type: 'linkCard';
  url: string;
  ogp?: Ogp;
}

// 「(先頭 or 直前が空行) + URL + (直後が空行 or 末尾)」を要求する
const ISOLATED_URL_START = /(^|\n\n)(https?:\/\/[^\s<]+)[ \t]*(?=\n\n|\n?$)/;
const ISOLATED_URL_TOKEN = /^(https?:\/\/[^\s<]+)[ \t]*(?:\n(?=\n)|\n$|$)/;

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const hostOf = (url: string): string => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

// 大小は mk-link-card の layout="auto" が card-type と画像の大きさから決める。
// og:image:width / height があれば img に付け、画像を読み込む前から大きさが決まるようにする
export const renderLinkCard = (url: string, ogp: Ogp | undefined): string => {
  const size =
    ogp?.imageWidth && ogp.imageHeight
      ? ` width="${ogp.imageWidth}" height="${ogp.imageHeight}"`
      : '';
  const image = ogp?.image
    ? `<img slot="image" src="${escapeHtml(ogp.image)}"${size} alt="" loading="lazy">`
    : '';
  const cardType = ogp?.cardType ? ` card-type="${escapeHtml(ogp.cardType)}"` : '';
  const description = ogp?.description
    ? `<span slot="description">${escapeHtml(ogp.description)}</span>`
    : '';
  return `<mk-link-card layout="auto"${cardType} href="${escapeHtml(url)}">${image}${escapeHtml(ogp?.title ?? url)}${description}<span slot="url">${escapeHtml(hostOf(url))}</span></mk-link-card>\n`;
};

export const markedLinkCard = (fetchOgp?: FetchOgp): MarkedExtension => ({
  async: true,
  async walkTokens(token) {
    if (token.type !== 'linkCard' || !fetchOgp) return;
    const t = token as LinkCardToken;
    t.ogp = await fetchOgp(t.url);
  },
  extensions: [
    {
      name: 'linkCard',
      level: 'block',
      start(src) {
        const match = ISOLATED_URL_START.exec(src);
        // グループ1（先頭 or "\n\n"）の長さぶんずらして、URL 自体の開始位置を返す
        return match ? match.index + match[1].length : undefined;
      },
      tokenizer(src) {
        const match = ISOLATED_URL_TOKEN.exec(src);
        if (!match) return undefined;
        const token: LinkCardToken = {
          type: 'linkCard',
          raw: match[0],
          url: match[1]
        };
        return token;
      },
      renderer(token) {
        const { url, ogp } = token as LinkCardToken;
        return renderLinkCard(url, ogp);
      }
    }
  ]
});
