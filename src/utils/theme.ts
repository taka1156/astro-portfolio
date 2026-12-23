export type Theme = 'light' | 'dark';

// <html data-theme> や mk-theme-toggle の値を Theme にそろえる（不明な値はライト）
export const toTheme = (value: string | null | undefined): Theme =>
  value === 'dark' ? 'dark' : 'light';
