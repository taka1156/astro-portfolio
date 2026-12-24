import { Marked } from 'marked';
import { describe, expect, it } from 'vite-plus/test';
import { markedDetails } from './markedDetails';

const parse = (md: string) =>
  new Marked().use(markedDetails()).parse(md, { async: false });

describe('markedDetails', () => {
  it('turns :::details into a closed details with the title as summary', () => {
    expect(parse(':::details Docker Desktop\nbody\n:::')).toBe(
      '<details>\n<summary>Docker Desktop</summary>\n<p>body</p>\n</details>\n'
    );
  });

  it('opens it with {open} and uses Details when there is no title', () => {
    expect(parse(':::details{open}\nbody\n:::')).toContain(
      '<details open>\n<summary>Details</summary>'
    );
  });

  it('handles nested details', () => {
    const html = parse(':::details outer\n:::details inner\nx\n:::\n:::');
    expect(html.match(/<details>/g)).toHaveLength(2);
  });

  it('leaves an unclosed block as text', () => {
    expect(parse(':::details title\nbody')).not.toContain('<details');
  });
});
