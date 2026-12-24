import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

// ビルド時に作る OGP 画像（dist/ogp/**.png）。旧ブログ（webspaces-vinext の scripts/ogp）と同じ見た目:
// 記事は青のグラデーションに背景画像・題名・ロゴとサイト名（SITE_TITLE）、一覧やタグ・カテゴリーはアイコン 1 枚
export const OGP_SIZE = {
  large: { width: 1200, height: 630 },
  icon: { width: 128, height: 128 }
} as const;

export type OgpSize = (typeof OGP_SIZE)[keyof typeof OGP_SIZE];

// 配信する URL のパス（各セグメントは URL エンコードする）
export const ogpImagePath = (segments: string[]): string => {
  if (
    segments.length === 0 ||
    segments.some((s) => !s || s === '.' || s === '..' || s.includes('/'))
  ) {
    throw new Error(`Invalid OGP image segments: ${JSON.stringify(segments)}`);
  }
  return `/ogp/${segments.map(encodeURIComponent).join('/')}.png`;
};

const mimeOf = (path: string): string =>
  path.endsWith('.svg') ? 'image/svg+xml' : 'image/png';

export const toDataUrl = (data: Uint8Array, mime: string): string =>
  `data:${mime};base64,${Buffer.from(data).toString('base64')}`;

const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const toPng = (svg: string, width: number): Buffer =>
  new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();

// 画像 1 枚を 128px の正方形いっぱいに敷く（旧ブログの renderIcon と同じ。object-fit: cover）
export const renderIconImage = (
  data: Uint8Array,
  path: string,
  background?: string
): Buffer => {
  const { width, height } = OGP_SIZE.icon;
  const rect = background
    ? `<rect width="${width}" height="${height}" fill="${escapeXml(background)}"/>`
    : '';
  const href = escapeXml(toDataUrl(data, mimeOf(path)));
  return toPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${rect}<image href="${href}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/></svg>`,
    width
  );
};

export type ArticleImageAssets = {
  font: Buffer;
  // 記事の画像の背景（旧ブログの pablo-ogp.png）とロゴ（data URL）
  base: string;
  logo: string;
  logoText: string;
};

type Node = { type: string; props: Record<string, unknown> };
const h = (
  type: string,
  props: Record<string, unknown>,
  ...children: unknown[]
): Node => ({
  type,
  props: { ...props, children: children.length <= 1 ? children[0] : children }
});

// 記事の OGP（1200 x 630）。旧ブログの renderArticle と同じ配置
export const renderArticleImage = async (
  title: string,
  assets: ArticleImageAssets
): Promise<Buffer> => {
  const { width, height } = OGP_SIZE.large;
  const tree = h(
    'div',
    {
      style: {
        display: 'flex',
        width: '100%',
        height: '100%',
        padding: 32,
        boxSizing: 'border-box',
        backgroundImage:
          'linear-gradient(135deg, #6495ED 0%, #8FB8F6 50%, #B8D4FA 100%)'
      }
    },
    h(
      'div',
      {
        style: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flexGrow: 1,
          overflow: 'hidden',
          color: 'white',
          padding: 32,
          fontFamily: 'Noto Sans JP'
        }
      },
      h('img', {
        src: assets.base,
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: 16
        }
      }),
      // satori は absolute の背景画像を後から描くので、題名とロゴも relative にして上に重ねる
      h(
        'p',
        {
          style: {
            position: 'relative',
            marginTop: 64,
            fontSize: 56,
            textAlign: 'center'
          }
        },
        title
      ),
      h(
        'div',
        {
          style: {
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            marginTop: 32
          }
        },
        h('img', {
          src: assets.logo,
          width: 64,
          height: 64,
          style: { marginRight: 8 }
        }),
        h('p', { style: { fontSize: 40 } }, assets.logoText)
      )
    )
  );
  // satori は React の要素の形を受け取る（JSX を使わずに同じ形を作って渡す）
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
    width,
    height,
    fonts: [
      { name: 'Noto Sans JP', data: assets.font, style: 'normal', weight: 700 }
    ]
  });
  return toPng(svg, width);
};

export const readFileBytes = (path: string): Promise<Buffer> => readFile(path);

export const publicPath = (path: string): string =>
  join(process.cwd(), 'public', path.replace(/^\//, ''));
