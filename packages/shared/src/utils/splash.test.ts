import { describe, expect, it } from 'vite-plus/test';
import { SPLASH_DURATION, splashTiming } from './splash';

describe('splashTiming', () => {
  it('starts now with the whole duration when nothing was saved', () => {
    expect(splashTiming(Number.NaN, 1000)).toEqual({
      start: 1000,
      remaining: SPLASH_DURATION
    });
  });

  it('keeps the saved start and subtracts the time already shown', () => {
    expect(splashTiming(1000, 2500, 4500)).toEqual({ start: 1000, remaining: 3000 });
  });

  it('returns 0 remaining once the duration has passed', () => {
    expect(splashTiming(1000, 9000, 4500)).toEqual({ start: 1000, remaining: 0 });
  });

  it.each([0, -1, 5000])(
    'treats an invalid or future start (%s) as now',
    (startedAt) => {
      expect(splashTiming(startedAt, 2000, 4500)).toEqual({
        start: 2000,
        remaining: 4500
      });
    }
  );
});
