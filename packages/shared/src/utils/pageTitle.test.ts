import { describe, expect, it } from 'vite-plus/test';
import { pageTitle } from './pageTitle';

describe('pageTitle', () => {
  it('puts the page name before the site name', () => {
    expect(pageTitle('webspaces blog', 'タグ 一覧')).toBe(
      'タグ 一覧 | webspaces blog'
    );
  });

  it.each([undefined, '', '   '])('returns only the site name for %j', (title) => {
    expect(pageTitle('webspaces portfolio', title)).toBe('webspaces portfolio');
  });

  it('trims spaces around the page name', () => {
    expect(pageTitle('webspaces portfolio', ' 制作物 ')).toBe(
      '制作物 | webspaces portfolio'
    );
  });
});
