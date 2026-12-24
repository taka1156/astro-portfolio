import { join } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE_TITLE } from '../../constants';
import { getArticles, getClassifications } from '../../utils/blog';
import {
  publicPath,
  readFileBytes,
  renderArticleImage,
  renderIconImage,
  toDataUrl
} from '../../utils/ogpImage';

// OGP 画像をビルド時に dist/ogp/**.png として書き出す（旧ブログの scripts/ogp と同じ組み合わせ）。
// top・categories・tags・profile と、タグ・カテゴリーごと、記事ごとの画像
type Image =
  | { kind: 'icon'; file: string; background?: string }
  | { kind: 'article'; title: string };

const ASSETS = join(process.cwd(), 'src', 'assets', 'ogp');
const SHARED_IMG = join(process.cwd(), 'node_modules', 'shared', 'img', 'icon');
const UI = (name: string) => join(SHARED_IMG, 'ui', `${name}.svg`);
const LOGO = join(SHARED_IMG, 'utils', 'logo-no-title.png');

export const getStaticPaths = (async () => {
  const [articles, tags, categories] = await Promise.all([
    getArticles(),
    getClassifications('tag'),
    getClassifications('category')
  ]);
  const page = (path: string, image: Image) => ({
    params: { path },
    props: { image }
  });
  return [
    page('top', { kind: 'icon', file: LOGO }),
    page('categories', { kind: 'icon', file: UI('category') }),
    page('tags', { kind: 'icon', file: UI('tag') }),
    page('profile', { kind: 'icon', file: UI('profile') }),
    ...tags.map(({ name, image }) =>
      page(`tag/${name}`, {
        kind: 'icon',
        file: image ? publicPath(image) : UI('tag')
      })
    ),
    ...categories.map(({ name, image }) =>
      page(`category/${name}`, {
        kind: 'icon',
        file: image ? publicPath(image) : UI('category'),
        background: 'white'
      })
    ),
    ...articles.map(({ summary }) =>
      page(`article/${summary.slug}`, { kind: 'article', title: summary.title })
    )
  ];
}) satisfies GetStaticPaths;

// 記事の画像で使うフォントと画像は 1 回だけ読む
let articleAssets: Promise<Parameters<typeof renderArticleImage>[1]> | undefined;
const getArticleAssets = () => {
  articleAssets ??= Promise.all([
    readFileBytes(join(ASSETS, 'NotoSansJP-Bold.ttf')),
    readFileBytes(join(ASSETS, 'pablo-ogp.png')),
    readFileBytes(LOGO)
  ]).then(([font, base, logo]) => ({
    font,
    base: toDataUrl(base, 'image/png'),
    logo: toDataUrl(logo, 'image/png'),
    logoText: SITE_TITLE
  }));
  return articleAssets;
};

export const GET: APIRoute = async ({ props }) => {
  const image = props.image as Image;
  const png =
    image.kind === 'article'
      ? await renderArticleImage(image.title, await getArticleAssets())
      : renderIconImage(
          await readFileBytes(image.file),
          image.file,
          image.background
        );
  return new Response(Uint8Array.from(png), {
    headers: { 'content-type': 'image/png' }
  });
};
