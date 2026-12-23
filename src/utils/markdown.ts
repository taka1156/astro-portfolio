import { Marked } from 'marked';

const marked = new Marked({ gfm: true, breaks: true });

// 制作物の本文（Markdown）を HTML にする
export const renderMarkdown = (md: string): string =>
  marked.parse(md, { async: false });
