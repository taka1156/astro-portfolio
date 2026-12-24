import { describe, expect, it } from 'vite-plus/test';
import { toTheme } from './theme';

describe('toTheme', () => {
  it('keeps dark and light', () => {
    expect(toTheme('dark')).toBe('dark');
    expect(toTheme('light')).toBe('light');
  });

  it.each([undefined, null, '', 'auto'])('falls back to light for %j', (value) => {
    expect(toTheme(value)).toBe('light');
  });
});
