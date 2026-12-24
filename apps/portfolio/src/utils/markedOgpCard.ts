import type { MarkedExtension, Tokens } from 'marked';

// webspaces の markedOGPEmbed と同じ。前後が空行の URL だけの段落を ogp-card にする
interface OgpCardToken extends Tokens.Generic {
  type: 'ogpCard';
  url: string;
}

// 「(先頭 or 直前が空行) + URL + (直後が空行 or 末尾)」を要求する
const ISOLATED_URL_START = /(^|\n\n)(https?:\/\/[^\s<]+)[ \t]*(?=\n\n|\n?$)/;
const ISOLATED_URL_TOKEN = /^(https?:\/\/[^\s<]+)[ \t]*(?:\n(?=\n)|\n$|$)/;

const escapeAttr = (str: string): string =>
  str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export const markedOgpCard = (backendUrl: string): MarkedExtension => ({
  extensions: [
    {
      name: 'ogpCard',
      level: 'block',
      start(src) {
        const match = ISOLATED_URL_START.exec(src);
        // グループ1（先頭 or "\n\n"）の長さぶんずらして、URL 自体の開始位置を返す
        return match ? match.index + match[1].length : undefined;
      },
      tokenizer(src) {
        const match = ISOLATED_URL_TOKEN.exec(src);
        if (!match) return undefined;
        const token: OgpCardToken = {
          type: 'ogpCard',
          raw: match[0],
          url: match[1]
        };
        return token;
      },
      renderer(token) {
        const { url } = token as OgpCardToken;
        return `<div class="ogp-embed"><ogp-card backend-url="${escapeAttr(backendUrl)}" url="${escapeAttr(url)}"></ogp-card></div>\n`;
      }
    }
  ]
});
