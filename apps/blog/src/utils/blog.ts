import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type {
  ArticleElement,
  ArticleSummary,
  ClassificationKind,
  ClassificationWithPosts
} from '../types/blog';

// pnpm sync が書き出す場所（public/blog/contents）
const CONTENTS_DIR = join(process.cwd(), 'public', 'blog', 'contents');

// ファイルがない・壊れているときは undefined（同期していなくてもビルドできるように）
const readJson = async (path: string): Promise<unknown> => {
  try {
    return JSON.parse(await readFile(path, 'utf-8'));
  } catch {
    return undefined;
  }
};

const time = (iso: string): number => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 0 : t;
};

// 新しく書いた順（作成日が同じなら題名順）
export const byNewest = (a: ArticleSummary, b: ArticleSummary): number =>
  time(b.created_at) - time(a.created_at) || a.title.localeCompare(b.title, 'ja');

export const toArticles = (data: unknown): ArticleElement[] => {
  if (typeof data !== 'object' || data === null || !('all' in data)) return [];
  if (!Array.isArray(data.all)) return [];
  return (data.all as ArticleElement[])
    .filter((article) => typeof article?.summary?.slug === 'string')
    .toSorted((a, b) => byNewest(a.summary, b.summary));
};

export const toClassifications = (data: unknown): ClassificationWithPosts[] =>
  Array.isArray(data)
    ? (data as ClassificationWithPosts[]).filter(
        (item) => typeof item?.name === 'string'
      )
    : [];

// カテゴリー・タグの名前で記事を絞る（新しい順のまま）
export const filterArticles = (
  articles: ArticleSummary[],
  kind: ClassificationKind,
  name: string
): ArticleSummary[] =>
  articles.filter((article) =>
    kind === 'category'
      ? article.category?.name === name
      : (article.tags ?? []).some((tag) => tag.name === name)
  );

// 分類ごとの記事の数を付ける。記事が 1 件もない分類は一覧に出さない
export const withCounts = (
  items: ClassificationWithPosts[],
  articles: ArticleSummary[],
  kind: ClassificationKind
): (ClassificationWithPosts & { count: number })[] =>
  items
    .map((item) => ({
      ...item,
      count: filterArticles(articles, kind, item.name).length
    }))
    .filter((item) => item.count > 0);

export const getArticles = async (dir = CONTENTS_DIR): Promise<ArticleElement[]> =>
  toArticles(await readJson(join(dir, 'all.json')));

export const getClassifications = async (
  kind: ClassificationKind,
  dir = CONTENTS_DIR
): Promise<ClassificationWithPosts[]> =>
  toClassifications(await readJson(join(dir, `${kind}.json`)));
