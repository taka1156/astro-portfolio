# webspaces

taka1156 のサイトをまとめたモノレポ（pnpm workspaces）。

| パス                | 内容                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `apps/portfolio`    | ペライチのポートフォリオサイト。Astro で静的に書き出し、Cloudflare Workers（Static Assets）で配信する |
| `apps/blog`         | ブログ。Astro で静的に書き出し、ポートフォリオとは別の Worker・ドメインで配信する                     |
| `packages/cms-sync` | R2 の cms バケットから、実行したディレクトリの `public/{namespace}/` にデータと画像を同期する CLI     |
| `packages/shared`   | 2 つのサイトで共用するアイコン画像、スプラッシュ（ロゴのアニメーション）、小さな関数                  |

## コマンド（リポジトリ直下）

| コマンド           | 内容                                                            |
| ------------------ | --------------------------------------------------------------- |
| `pnpm check`       | ワークスペース全体のフォーマット・lint・型チェック（Vite+）     |
| `pnpm test`        | 各パッケージのユニットテスト（Vite+）                           |
| `pnpm build`       | 各アプリを書き出す                                              |
| `pnpm test:visual` | 見た目の差分テスト（[見た目の差分テスト](#見た目の差分テスト)） |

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

## CI

- `.github/workflows/ci.yml`（ジョブ `check`）：push と pull request のたびに `pnpm build`・`pnpm check`・`pnpm test` を回す。型チェックは Astro が書き出し時に作る `.astro/types.d.ts` を読むので、`pnpm check` の前に書き出す
- `.github/workflows/visual.yml`（ジョブ `visual`）：下の見た目の差分テストを回す

## 見た目の差分テスト

`tests/visual/` に、書き出したブログとポートフォリオを Playwright でスクリーンショットするテストがある。`pnpm test:visual` は `tests/visual/fixtures/` のサンプルの記事・制作物を各アプリの `public/` に置き（`tests/visual/prepare.mjs`。pnpm sync したデータがあるときは上書きせずに止まる）、`pnpm build` で書き出してから、`astro preview`（ブログは 4321、ポートフォリオは 4322）で開いて撮る。撮るのはブログのトップと記事、ポートフォリオのトップで、PC（1280 x 800）と SP（390 x 844）の幅、ライトとダークのテーマで画面全体を撮る（`tests/visual/pages.spec.ts`、幅は `playwright.config.ts` の projects）。基準画像は `tests/visual/__screenshots__/` にある。

- リンクカードの OGP（MonoKit の `/api/ogp`）と GitHub の草は、テストの中で固定の中身に差し替える。MonoKit の配布物（`tokens.css`・`components.js`）は本物を読むので、MonoKit の見た目が変わると差分が出る
- CI：push と pull request のたびに Playwright 公式の Docker イメージ（`mcr.microsoft.com/playwright`、`@playwright/test` と同じバージョン）の中で回す。失敗すると差分のレポートを artifact `playwright-report` に、撮った画像を artifact `visual-baselines` に出す。基準画像がないページは撮った画像を基準にして失敗する
- 手元で回す：フォントと描画はマシンごとに違うので、同じイメージの中で回す（イメージに pnpm が入っていないので、`packageManager` と同じ版を入れてから回す）

```
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.66.1-noble sh -c "npm i -g pnpm@12.30.1 && pnpm install --frozen-lockfile && pnpm test:visual"
```

- 見た目を意図して変えたときの基準画像の更新は、次のどちらか
  - ワークフローを手動実行して `update` にチェックを入れ、artifact `visual-baselines` を `tests/visual/__screenshots__/` に展開してコミットする
  - 上のイメージの中で `pnpm test:visual --update-snapshots` を回し、変わったファイルをコミットする

`@playwright/test` を上げるときは、ワークフローと上のコマンドのイメージのタグも同じバージョンにする。
