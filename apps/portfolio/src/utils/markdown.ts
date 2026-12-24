import { Marked } from 'marked';
import { OGP_CARD_URL } from '../constants';
import { markedOgpCard } from './markedOgpCard';

const marked = new Marked({ gfm: true, breaks: true }).use(
  markedOgpCard(`${OGP_CARD_URL}/api/ogp`)
);

// 制作物の本文（Markdown）を HTML にする。URL だけの段落は ogp-card のリンクカードになる
export const renderMarkdown = (md: string): string =>
  marked.parse(md, { async: false });
