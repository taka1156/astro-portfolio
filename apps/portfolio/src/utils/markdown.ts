import { Marked } from 'marked';
import { markedFullWidthHeading } from 'shared/utils/markedFullWidthHeading';
import { markedLinkCard } from 'shared/utils/markedLinkCard';
import { createOgpFetcher, type FetchOgp } from 'shared/utils/ogp';

// リンクカードの OGP はビルドの間で同じ URL を 1 回だけ取りに行く
const defaultFetchOgp = createOgpFetcher();

// 制作物の本文（Markdown）を HTML にする。URL だけの段落は mk-link-card のリンクカードになり、
// OGP はビルド時にリンク先のページから読む（ブログと同じ）
export const renderMarkdown = (
  md: string,
  fetchOgp: FetchOgp = defaultFetchOgp
): Promise<string> =>
  new Marked({ gfm: true, breaks: true, async: true })
    .use(markedFullWidthHeading())
    .use(markedLinkCard(fetchOgp))
    .parse(md, { async: true });
