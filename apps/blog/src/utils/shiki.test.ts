import { describe, expect, it } from 'vite-plus/test';
import { highlight, resolveLang } from './shiki';

describe('resolveLang', () => {
  it.each([
    ['ts', 'typescript'],
    ['shell', 'shellscript'],
    ['bash', 'shellscript'],
    ['jsonc', 'json'],
    ['go', 'go'],
    ['rs', 'rust'],
    ['mbt', 'moonbit'],
    ['py', 'python'],
    ['ts:src/index.ts', 'typescript'],
    ['JavaScript', 'javascript']
  ])('resolves %j to %j', (info, lang) => {
    expect(resolveLang(info)).toBe(lang);
  });

  it.each(['', undefined, 'txt', 'sql'])(
    'falls back to plaintext for %j',
    (info) => {
      expect(resolveLang(info)).toBe('plaintext');
    }
  );
});

describe('highlight', () => {
  it('returns a pre.shiki colored with the --code-* variables', async () => {
    const html = await highlight('const a = 1;', 'ts');
    expect(html).toContain('<pre class="shiki css-variables"');
    expect(html).toContain('var(--code-');
  });

  it.each(['moonbit', 'rust', 'python', 'shell'])('colors %s', async (lang) => {
    const html = await highlight('fn main() {}', lang);
    expect(html).toContain('var(--code-token-');
  });

  it('escapes code in an unknown language', async () => {
    const html = await highlight('<b>', 'unknown');
    expect(html).toContain('&#x3C;b>');
  });
});
