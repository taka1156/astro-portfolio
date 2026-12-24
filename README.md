# webspaces

taka1156 のサイトをまとめたモノレポ（pnpm workspaces）。

| パス                | 内容                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `apps/portfolio`    | ペライチのポートフォリオサイト。Astro で静的に書き出し、Cloudflare Workers（Static Assets）で配信する |
| `apps/blog`         | ブログ。Astro で静的に書き出し、ポートフォリオとは別の Worker・ドメインで配信する                     |
| `packages/cms-sync` | R2 の cms バケットから、実行したディレクトリの `public/{namespace}/` にデータと画像を同期する CLI     |
| `packages/shared`   | 2 つのサイトで共用するアイコン画像、スプラッシュ（ロゴのアニメーション）、小さな関数                  |

## コマンド（リポジトリ直下）

| コマンド     | 内容                                                        |
| ------------ | ----------------------------------------------------------- |
| `pnpm check` | ワークスペース全体のフォーマット・lint・型チェック（Vite+） |
| `pnpm test`  | 各パッケージのユニットテスト（Vite+）                       |
| `pnpm build` | 各アプリを書き出す                                          |

## ポートフォリオ（`apps/portfolio`）

`apps/portfolio` で実行するか、直下から `pnpm --filter portfolio <コマンド>` で実行する。

| コマンド          | 内容                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm sync`       | R2 の cms バケットから `public/portfolio/` に制作物のデータと画像を同期する（`apps/portfolio/.env.example` の変数が要る） |
| `pnpm dev`        | 開発サーバー                                                                                                              |
| `pnpm build`      | `dist/` に書き出す                                                                                                        |
| `pnpm run deploy` | `dist/` を Workers にデプロイする（`pnpm deploy` は pnpm 自体のコマンドになるので `run` を付ける）                        |

同期していなくてもビルドでき、そのときは制作物とスキルが空で表示される。

## ブログ（`apps/blog`）

`apps/blog` で実行するか、直下から `pnpm --filter blog <コマンド>` で実行する。コマンドはポートフォリオと同じ。

| コマンド          | 内容                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------- |
| `pnpm sync`       | R2 の cms バケットから `public/blog/` に記事の JSON とタグ・カテゴリーの画像を同期する |
| `pnpm dev`        | 開発サーバー                                                                           |
| `pnpm build`      | `dist/` に書き出す                                                                     |
| `pnpm run deploy` | `dist/` を Workers（`blog`）にデプロイする                                             |

- 記事は taka1156/brite が書き出した `blog/contents/all.json`・`category.json`・`tag.json` を読む。同期していなくてもビルドでき、そのときは記事が空で表示される
- 本文の Markdown は marked（GFM）に marked-alert・`:::details`・URL だけの段落のリンクカード（mk-link-card）・「##」の後が全角スペースの見出しを足して HTML にし、Shiki（MonoKit の `--code-*` 変数のテーマ）でコードに色を付けて、mk-prose に入れる。変換は `packages/shared` の `markdown.ts`（`renderArticle`）にあり、ポートフォリオの制作物の本文も同じ変換を使う
- リンクカードの題名・説明・画像はビルドでは読まず、閲覧時に MonoKit の mk-link-card が `ogp-origin`（MonoKit のサーバー `https://mono-kit.taka1156.site`、各アプリの `constants` の `MONO_KIT_ORIGIN`）の `/api/ogp` から読んで入れる。HTML に書くのは URL とドメインだけで、読めないときはそのまま URL だけのカードになる。大きいカードか小さいカードかは mk-link-card の `layout="auto"` が `card-type`（twitter:card）と画像の大きさで決める。別ドメインから読むので、MonoKit の Worker の `OGP_ALLOWED_ORIGINS` に各サイトのオリジンが要る
- OGP 画像はビルド時に `dist/ogp/**.png` へ書き出す（`src/pages/ogp/[...path].png.ts`、satori と resvg）。記事は旧ブログと同じ青のグラデーション・背景画像・題名・ロゴと「Webspaces」の 1200 x 630、トップ・一覧・プロフィール・タグ・カテゴリーはそのアイコンの 128 x 128。フォント（Noto Sans JP Bold）と背景画像は `src/assets/ogp/`、ロゴと一覧のアイコンは `packages/shared/img/icon/`
