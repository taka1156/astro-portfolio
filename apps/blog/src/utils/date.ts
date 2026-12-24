// 記事の日付は日本時間で出す（brite の created_at は +09:00 付きの ISO 8601。空のこともある）
const TIME_ZONE = 'Asia/Tokyo';

const parse = (iso: string | undefined): Date | undefined => {
  if (!iso) return undefined;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const parts = (date: Date) => {
  const values = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  );
  return { year: values.year, month: values.month, day: values.day };
};

// 2026/6/22 の形。日付がない・読めないときは空文字
export const formatDate = (iso: string | undefined): string => {
  const date = parse(iso);
  if (!date) return '';
  const { year, month, day } = parts(date);
  return `${year}/${month}/${day}`;
};

// <time datetime> 用の 2026-06-22 の形。日付がない・読めないときは空文字
export const toDateAttr = (iso: string | undefined): string => {
  const date = parse(iso);
  if (!date) return '';
  const { year, month, day } = parts(date);
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
};
