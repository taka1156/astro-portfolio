// スプラッシュを出してから閉じ始めるまでの時間（webspaces と同じ。閉じる動きは約 0.35 秒）
export const SPLASH_DURATION = 4500;

// 再読み込みしても最初の開始時刻から数え、残りの時間だけ出す。
// 保存した開始時刻がない・おかしいときは今から数える
export const splashTiming = (
  startedAt: number,
  now: number,
  duration = SPLASH_DURATION
): { start: number; remaining: number } => {
  const start =
    Number.isFinite(startedAt) && startedAt > 0 && startedAt <= now
      ? startedAt
      : now;
  return { start, remaining: Math.max(0, duration - (now - start)) };
};
