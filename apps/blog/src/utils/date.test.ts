import { describe, expect, it } from 'vite-plus/test';
import { formatDate, toDateAttr } from './date';

describe('formatDate', () => {
  it('formats the date in Japan time', () => {
    expect(formatDate('2026-06-22T01:13:24+09:00')).toBe('2026/6/22');
  });

  it('uses the Japan date even when the UTC date is the day before', () => {
    expect(formatDate('2026-06-21T16:00:00Z')).toBe('2026/6/22');
  });

  it.each(['', undefined, 'not a date'])(
    'returns an empty string for %j',
    (value) => {
      expect(formatDate(value)).toBe('');
    }
  );
});

describe('toDateAttr', () => {
  it('returns a zero-padded date in Japan time', () => {
    expect(toDateAttr('2020-09-13T10:00:00+09:00')).toBe('2020-09-13');
  });

  it('returns an empty string when there is no date', () => {
    expect(toDateAttr('')).toBe('');
  });
});
