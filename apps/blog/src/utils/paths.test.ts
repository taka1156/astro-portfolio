import { describe, expect, it } from 'vite-plus/test';
import { articlePath, classificationPath } from './paths';

describe('articlePath', () => {
  it('builds the article URL with a trailing slash', () => {
    expect(articlePath('76fdc1e8-8d42')).toBe('/article/76fdc1e8-8d42/');
  });
});

describe('classificationPath', () => {
  it('builds the category and tag URLs', () => {
    expect(classificationPath('category', 'programming_contest')).toBe(
      '/category/programming_contest/'
    );
    expect(classificationPath('tag', 'go')).toBe('/tag/go/');
  });

  it('encodes names that are not URL-safe', () => {
    expect(classificationPath('tag', 'c++')).toBe('/tag/c%2B%2B/');
  });
});
