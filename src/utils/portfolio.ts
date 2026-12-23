import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { ArticleClassified, ArticleElement, Skill } from '../types/portfolio';

// pnpm sync が書き出す場所（public/portfolio/contents）
const CONTENTS_DIR = join(process.cwd(), 'public', 'portfolio', 'contents');

// ファイルがない・壊れているときは undefined（同期していなくてもビルドできるように）
const readJson = async (path: string): Promise<unknown> => {
  try {
    return JSON.parse(await readFile(path, 'utf-8'));
  } catch {
    return undefined;
  }
};

export const toArticles = (data: unknown): ArticleElement[] => {
  if (typeof data !== 'object' || data === null || !('all' in data)) return [];
  return Array.isArray(data.all) ? (data.all as ArticleElement[]) : [];
};

export const toClassifications = (data: unknown): ArticleClassified[] =>
  Array.isArray(data) ? (data as ArticleClassified[]) : [];

// スキルは制作物のタグから出す（制作物が多い順、同数は名前順）
export const toSkills = (tags: ArticleClassified[]): Skill[] =>
  tags
    .map((tag) => ({ name: tag.name, image: tag.image, count: tag.posts.length }))
    .filter((skill) => skill.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ja'));

export const maxSkillCount = (skills: Skill[]): number =>
  skills.reduce((max, skill) => Math.max(max, skill.count), 0);

export const getArticles = async (dir = CONTENTS_DIR): Promise<ArticleElement[]> =>
  toArticles(await readJson(join(dir, 'all.json')));

export const getTags = async (dir = CONTENTS_DIR): Promise<ArticleClassified[]> =>
  toClassifications(await readJson(join(dir, 'tag.json')));
