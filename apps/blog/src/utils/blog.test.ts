import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import type { ArticleElement, ArticleSummary } from '../types/blog';
import {
  byNewest,
  filterArticles,
  getArticles,
  getClassifications,
  toArticles,
  toClassifications,
  withCounts
} from './blog';

const summary = (
  slug: string,
  created_at: string,
  category = 'tool',
  tags: string[] = []
): ArticleSummary => ({
  slug,
  title: slug,
  category: { name: category, image: `/blog/images/category/${category}.svg` },
  tags: tags.map((name) => ({ name, image: `/blog/images/tag/${name}.svg` })),
  created_at,
  updated_at: ''
});

const article = (s: ArticleSummary): ArticleElement => ({ summary: s, content: '' });

describe('byNewest', () => {
  it('puts the newer article first', () => {
    const older = summary('a', '2020-01-01T00:00:00+09:00');
    const newer = summary('b', '2026-06-22T01:13:24+09:00');
    expect([older, newer].toSorted(byNewest).map((s) => s.slug)).toEqual(['b', 'a']);
  });

  it('sorts by title when the dates are the same, and treats a broken date as oldest', () => {
    const items = [
      summary('b', '2026-01-01T00:00:00+09:00'),
      summary('x', 'not a date'),
      summary('a', '2026-01-01T00:00:00+09:00')
    ];
    expect(items.toSorted(byNewest).map((s) => s.slug)).toEqual(['a', 'b', 'x']);
  });
});

describe('toArticles', () => {
  it('returns the articles in all, newest first', () => {
    const data = {
      all: [
        article(summary('old', '2020-01-01T00:00:00+09:00')),
        article(summary('new', '2026-01-01T00:00:00+09:00'))
      ]
    };
    expect(toArticles(data).map((a) => a.summary.slug)).toEqual(['new', 'old']);
  });

  it('drops entries without a slug', () => {
    expect(toArticles({ all: [{ summary: {} }, null] })).toEqual([]);
  });

  it.each([undefined, null, [], {}, { all: 'x' }])(
    'returns an empty list for broken data (%j)',
    (data) => {
      expect(toArticles(data)).toEqual([]);
    }
  );
});

describe('toClassifications', () => {
  it('keeps entries that have a name', () => {
    const data = [{ name: 'go', image: '/go.svg', posts: [] }, { image: '/x.svg' }];
    expect(toClassifications(data).map((c) => c.name)).toEqual(['go']);
  });

  it('returns an empty list when the data is not an array', () => {
    expect(toClassifications({ name: 'go' })).toEqual([]);
  });
});

describe('filterArticles', () => {
  const articles = [
    summary('a', '2026-01-01', 'tool', ['go', 'git']),
    summary('b', '2025-01-01', 'frontend', ['vue']),
    summary('c', '2024-01-01', 'tool', ['go'])
  ];

  it('keeps the articles of a category', () => {
    expect(filterArticles(articles, 'category', 'tool').map((a) => a.slug)).toEqual([
      'a',
      'c'
    ]);
  });

  it('keeps the articles that have a tag', () => {
    expect(filterArticles(articles, 'tag', 'go').map((a) => a.slug)).toEqual([
      'a',
      'c'
    ]);
  });

  it('returns nothing for a name no article uses', () => {
    expect(filterArticles(articles, 'tag', 'rust')).toEqual([]);
  });
});

describe('withCounts', () => {
  it('adds the number of articles and drops classifications with none', () => {
    const articles = [summary('a', '2026-01-01', 'tool', ['go'])];
    const tags = [
      { name: 'go', image: '/go.svg', posts: [] },
      { name: 'vue', image: '/vue.svg', posts: [] }
    ];
    expect(withCounts(tags, articles, 'tag')).toEqual([
      { name: 'go', image: '/go.svg', posts: [], count: 1 }
    ]);
  });
});

describe('getArticles and getClassifications', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'blog-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('reads all.json and tag.json from the directory', async () => {
    await writeFile(
      join(dir, 'all.json'),
      JSON.stringify({ all: [article(summary('a', '2026-01-01'))] })
    );
    await writeFile(
      join(dir, 'tag.json'),
      JSON.stringify([{ name: 'go', image: '/go.svg', posts: [] }])
    );
    expect((await getArticles(dir)).map((a) => a.summary.slug)).toEqual(['a']);
    expect((await getClassifications('tag', dir)).map((t) => t.name)).toEqual([
      'go'
    ]);
  });

  it('returns empty lists when the files are missing or broken', async () => {
    await writeFile(join(dir, 'category.json'), '{ broken');
    expect(await getArticles(dir)).toEqual([]);
    expect(await getClassifications('category', dir)).toEqual([]);
  });
});
