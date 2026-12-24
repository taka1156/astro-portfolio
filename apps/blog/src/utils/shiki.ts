import {
  createCssVariablesTheme,
  createHighlighterCore,
  type HighlighterCore
} from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

// 色は MonoKit の --code-* 変数で付ける（mk-prose の pre と mk-code が同じ変数を使う）
const theme = createCssVariablesTheme({
  name: 'css-variables',
  variablePrefix: '--code-',
  variableDefaults: {},
  fontStyle: true
});

// 使う言語だけを 1 つずつ読み込む（shiki/core。全言語の入った shiki 本体は読まない）。
// 増やすときはここと SUPPORTED の両方に足す
const LANGS = [
  import('shiki/langs/shellscript.mjs'),
  import('shiki/langs/javascript.mjs'),
  import('shiki/langs/typescript.mjs'),
  import('shiki/langs/rust.mjs'),
  import('shiki/langs/moonbit.mjs'),
  import('shiki/langs/python.mjs'),
  import('shiki/langs/go.mjs'),
  import('shiki/langs/html.mjs'),
  import('shiki/langs/css.mjs'),
  import('shiki/langs/json.mjs'),
  import('shiki/langs/yaml.mjs'),
  import('shiki/langs/markdown.mjs'),
  import('shiki/langs/dockerfile.mjs')
];

const SUPPORTED = new Set([
  'shellscript',
  'javascript',
  'typescript',
  'rust',
  'moonbit',
  'python',
  'go',
  'html',
  'css',
  'json',
  'yaml',
  'markdown',
  'dockerfile'
]);

// 読み込んだ言語の別名（記事の ```bash などをそのまま使えるように）
const ALIASES: Record<string, string> = {
  sh: 'shellscript',
  bash: 'shellscript',
  shell: 'shellscript',
  zsh: 'shellscript',
  js: 'javascript',
  ts: 'typescript',
  rs: 'rust',
  mbt: 'moonbit',
  py: 'python',
  golang: 'go',
  jsonc: 'json',
  yml: 'yaml',
  md: 'markdown',
  docker: 'dockerfile'
};

// ```ts:src/index.ts のようなファイル名付きも言語だけ見る。読み込んでいない言語は色なし（plaintext）
export const resolveLang = (info: string | undefined): string => {
  const name = (info ?? '')
    .trim()
    .split(/[\s:{]/)[0]
    .toLowerCase();
  const lang = ALIASES[name] ?? name;
  return SUPPORTED.has(lang) ? lang : 'plaintext';
};

// ビルドの間に 1 回だけ作る。正規表現は WASM を使わない JavaScript のエンジンで動かす
let highlighter: Promise<HighlighterCore> | undefined;
const getHighlighter = (): Promise<HighlighterCore> => {
  highlighter ??= createHighlighterCore({
    themes: [theme],
    langs: LANGS,
    engine: createJavaScriptRegexEngine()
  });
  return highlighter;
};

// コードを Shiki の pre.shiki（HTML）にする
export const highlight = async (code: string, info?: string): Promise<string> =>
  (await getHighlighter()).codeToHtml(code, {
    lang: resolveLang(info),
    theme: 'css-variables'
  });
