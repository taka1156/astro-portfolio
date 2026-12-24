import type { ClassificationKind } from '../types/blog';

// 各ページの URL（末尾は / で、dist/<path>/index.html に書き出す）
export const articlePath = (slug: string): string =>
  `/article/${encodeURIComponent(slug)}/`;

export const classificationPath = (kind: ClassificationKind, name: string): string =>
  `/${kind}/${encodeURIComponent(name)}/`;
