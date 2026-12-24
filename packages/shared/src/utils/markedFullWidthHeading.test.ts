import { Marked } from 'marked';
import { describe, expect, it } from 'vite-plus/test';
import {
  fixFullWidthHeadings,
  markedFullWidthHeading
} from './markedFullWidthHeading';

describe('fixFullWidthHeadings', () => {
  it('turns a full-width space after # into a half-width one', () => {
    expect(fixFullWidthHeadings('##\u3000関連リンク')).toBe('## 関連リンク');
    expect(fixFullWidthHeadings('###\u3000\u3000a')).toBe('### a');
  });

  it('leaves normal headings, text and code blocks alone', () => {
    const md = [
      '## ok',
      'a\u3000b',
      '```md',
      '##\u3000in code',
      '```',
      '#\u3000after'
    ].join('\n');
    expect(fixFullWidthHeadings(md)).toBe(
      ['## ok', 'a\u3000b', '```md', '##\u3000in code', '```', '# after'].join('\n')
    );
  });
});

describe('markedFullWidthHeading', () => {
  it('lets marked render the line as a heading', () => {
    const html = new Marked()
      .use(markedFullWidthHeading())
      .parse('##\u3000関連リンク', {
        async: false
      });
    expect(html).toBe('<h2>関連リンク</h2>\n');
  });
});
