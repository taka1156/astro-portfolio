# astro-portfolio

taka1156 のペライチのポートフォリオサイト。Astro で静的に書き出し、Cloudflare Workers（Static Assets）で配信する。

## コマンド

| コマンド      | 内容                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| `pnpm sync`   | R2 の cms バケットから `public/portfolio/` に制作物のデータと画像を同期する（`.env.example` の変数が要る） |
| `pnpm dev`    | 開発サーバー                                                                                               |
| `pnpm build`  | `dist/` に書き出す                                                                                         |
| `pnpm check`  | フォーマット・lint・型チェック（Vite+）                                                                    |
| `pnpm test`   | ユニットテスト（Vite+）                                                                                    |
| `pnpm deploy` | `dist/` を Workers にデプロイする                                                                          |

同期していなくてもビルドでき、そのときは制作物とスキルが空で表示される。
