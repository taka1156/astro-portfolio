import { createCssVariablesTheme, createHighlighter, type Highlighter } from 'shiki';

// 色は MonoKit の --code-* 変数で付ける（mk-prose の pre と mk-code が同じ変数を使う）
const theme = createCssVariablesTheme({
  name: 'css-variables',
  variablePrefix: '--code-',
  variableDefaults: {},
  fontStyle: true
});

// 記事で使う言語だけを読み込む（webspaces の shiki.ts と同じ並び）
const LANGS = [
  'markdown',
  'css',
  'scss',
  'javascript',
  'typescript',
  'python',
  'c',
  'cpp',
  'go',
  'rust',
  'moonbit',
  'sql',
  'shellscript',
  'makefile',
  'nginx',
  'dockerfile',
  'yaml',
  'json',
  'xml'
] as const;

// 読み込んだ言語の別名（記事の ```bash などをそのまま使えるように）
const ALIASES: Record<string, string> = {
  js: 'javascript',
  ts: 'typescript',
  sh: 'shellscript',
  bash: 'shellscript',
  shell: 'shellscript',
  zsh: 'shellscript',
  yml: 'yaml',
  jsonc: 'json',
  md: 'markdown',
  py: 'python',
  rs: 'rust',
  mbt: 'moonbit',
  docker: 'dockerfile',
  html: 'xml'
};

const SUPPORTED = new Set<string>(LANGS);

// ```ts:src/index.ts のようなファイル名付きも言語だけ見る。知らない言語は色なし（plaintext）
export const resolveLang = (info: string | undefined): string => {
  const name = (info ?? '')
    .trim()
    .split(/[\s:{]/)[0]
    .toLowerCase();
  const lang = ALIASES[name] ?? name;
  return SUPPORTED.has(lang) ? lang : 'plaintext';
};

// ビルドの間に 1 回だけ作る
let highlighter: Promise<Highlighter> | undefined;
const getHighlighter = (): Promise<Highlighter> => {
  highlighter ??= createHighlighter({ themes: [theme], langs: [...LANGS] });
  return highlighter;
};

// コードを Shiki の pre.shiki（HTML）にする
export const highlight = async (code: string, info?: string): Promise<string> =>
  (await getHighlighter()).codeToHtml(code, {
    lang: resolveLang(info),
    theme: 'css-variables'
  });
