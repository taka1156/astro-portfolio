import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import type { ArticleClassified, ArticleElement } from '../types/portfolio';
import {
  getArticles,
  getTags,
  maxSkillCount,
  toArticles,
  toClassifications,
  toSkills
} from './portfolio';

const tag = (name: string, posts: number): ArticleClassified => ({
  name,
  image: `/portfolio/images/tag/${name}.svg`,
  posts: Array.from({ length: posts }, () => ({}) as ArticleElement['summary'])
});

const article = (slug: string): ArticleElement => ({
  summary: {
    slug,
    title: slug,
    thumbnail: `/portfolio/images/${slug}.png`,
    category: tag('tool', 0),
    tags: [],
    created_at: '2026-01-01',
    updated_at: '2026-01-01'
  },
  content: '# body'
});

describe('toArticles', () => {
  it('returns the all array', () => {
    const all = [article('a'), article('b')];
    expect(toArticles({ all })).toEqual(all);
  });

  it.each([undefined, null, 'x', {}, { all: 'x' }])(
    'returns an empty array for %j',
    (data) => {
      expect(toArticles(data)).toEqual([]);
    }
  );
});

describe('toClassifications', () => {
  it('returns the array as is', () => {
    const tags = [tag('Go', 1)];
    expect(toClassifications(tags)).toEqual(tags);
  });

  it('returns an empty array when the data is not an array', () => {
    expect(toClassifications(undefined)).toEqual([]);
    expect(toClassifications({ all: [] })).toEqual([]);
  });
});

describe('toSkills', () => {
  it('orders by work count, then by name', () => {
    const skills = toSkills([tag('Vue', 1), tag('React', 3), tag('Go', 1)]);
    expect(skills.map((s) => [s.name, s.count])).toEqual([
      ['React', 3],
      ['Go', 1],
      ['Vue', 1]
    ]);
  });

  it('keeps the tag image', () => {
    expect(toSkills([tag('Go', 2)])[0]).toEqual({
      name: 'Go',
      image: '/portfolio/images/tag/Go.svg',
      count: 2
    });
  });

  it('drops tags with no works', () => {
    expect(toSkills([tag('Go', 0)])).toEqual([]);
  });

  it('returns an empty array for no tags', () => {
    expect(toSkills([])).toEqual([]);
  });
});

describe('maxSkillCount', () => {
  it('returns the largest count', () => {
    expect(maxSkillCount(toSkills([tag('Go', 2), tag('Vue', 5)]))).toBe(5);
  });

  it('returns 0 for no skills', () => {
    expect(maxSkillCount([])).toBe(0);
  });
});

describe('getArticles / getTags', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'portfolio-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('reads all.json and tag.json', async () => {
    const all = [article('a')];
    const tags = [tag('Go', 1)];
    await writeFile(join(dir, 'all.json'), JSON.stringify({ all }));
    await writeFile(join(dir, 'tag.json'), JSON.stringify(tags));

    expect(await getArticles(dir)).toEqual(all);
    expect(await getTags(dir)).toEqual(tags);
  });

  it('returns empty arrays when the files are missing', async () => {
    expect(await getArticles(dir)).toEqual([]);
    expect(await getTags(dir)).toEqual([]);
  });

  it('returns an empty array when the file is not valid JSON', async () => {
    await writeFile(join(dir, 'all.json'), '{');
    expect(await getArticles(dir)).toEqual([]);
  });
});
