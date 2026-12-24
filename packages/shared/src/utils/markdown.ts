import { Marked, type Tokens } from 'marked';
import markedAlert from 'marked-alert';
import { markedDetails } from './markedDetails';
import { markedFullWidthHeading } from './markedFullWidthHeading';
import { markedLinkCard } from './markedLinkCard';
import { highlight as defaultHighlight } from './shiki';

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type RenderedArticle = {
  html: string;
  toc: TocItem[];
};

type Options = {
  // URL だけの段落のカードが閲覧時に OGP を読む MonoKit のサーバーのオリジン（mk-link-card の ogp-origin）。
  // 渡さなければ URL だけのカード
  ogpOrigin?: string;
  // コードを pre.shiki にする（テストで差し替えられるように）
  highlight?: (code: string, lang?: string) => Promise<string>;
  // h2・h3 の id の頭。1 ページに本文が複数ある（ポートフォリオの制作物）ときに id が重ならないようにする
  idPrefix?: string;
};

type CodeToken = Tokens.Code & { highlighted?: string };

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'"
};

// 見出しの HTML から目次に出す文字だけを取り出す
const toPlainText = (html: string): string =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity] ?? entity)
    .trim();

// 記事の Markdown を mk-prose に入れる HTML にし、h2・h3 の目次を作る。ブログとポートフォリオで共用する。
// GFM のアラート（marked-alert）、:::details、Shiki のコード、URL だけの段落のリンクカード、
// 「##」の後が全角スペースの見出しに対応する
export const renderArticle = async (
  md: string,
  { ogpOrigin, highlight = defaultHighlight, idPrefix = 'section-' }: Options = {}
): Promise<RenderedArticle> => {
  const toc: TocItem[] = [];

  const marked = new Marked({ gfm: true, breaks: true, async: true })
    .use(markedFullWidthHeading())
    .use(markedAlert())
    .use(markedDetails())
    .use(markedLinkCard(ogpOrigin))
    .use({
      async: true,
      async walkTokens(token) {
        if (token.type !== 'code') return;
        const code = token as CodeToken;
        code.highlighted = await highlight(code.text, code.lang);
      },
      renderer: {
        code(token) {
          const { highlighted } = token as CodeToken;
          return highlighted === undefined ? false : `${highlighted}\n`;
        },
        heading(token) {
          const text = this.parser.parseInline(token.tokens);
          const level = token.depth;
          if (level !== 2 && level !== 3) return `<h${level}>${text}</h${level}>\n`;
          const id = `${idPrefix}${toc.length + 1}`;
          toc.push({ id, text: toPlainText(text), level });
          return `<h${level} id="${id}">${text}</h${level}>\n`;
        }
      }
    });

  const html = await marked.parse(md);
  return { html, toc };
};
