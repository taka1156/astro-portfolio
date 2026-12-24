import type { MarkedExtension, Tokens } from 'marked';

// 前後が空行の URL だけの段落を mk-link-card にする（旧ブログの markedOGPEmbed と同じ見つけ方）。
// OGP はビルド時には読まず、閲覧時に mk-link-card が読む
interface LinkCardToken extends Tokens.Generic {
  type: 'linkCard';
  url: string;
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

// 題名・説明・画像は、ogpOrigin を渡すと MonoKit の mk-link-card が閲覧時に
// <ogpOrigin>/api/ogp から読んで入れる（ogp-origin 属性）。ここで書くのは読めないときにも出る
// URL とドメインだけ。大小は mk-link-card の layout="auto" が card-type と画像の大きさから決める
export const renderLinkCard = (url: string, ogpOrigin?: string): string => {
  const origin = ogpOrigin ? ` ogp-origin="${escapeHtml(ogpOrigin)}"` : '';
  return `<mk-link-card layout="auto" href="${escapeHtml(url)}"${origin}>${escapeHtml(url)}<span slot="url">${escapeHtml(hostOf(url))}</span></mk-link-card>\n`;
};

export const markedLinkCard = (ogpOrigin?: string): MarkedExtension => ({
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
        const { url } = token as LinkCardToken;
        return renderLinkCard(url, ogpOrigin);
      }
    }
  ]
});
