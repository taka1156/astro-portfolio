// brite（taka1156/brite）が書き出す JSON の形（R2 の blog/contents/*.json）

// 記事に付くカテゴリー・タグ（記事の中では posts を持たない）
export type Classification = {
  name: string;
  image: string;
};

export type ArticleSummary = {
  slug: string;
  title: string;
  description?: string;
  thumbnail?: string;
  category: Classification;
  tags: Classification[];
  created_at: string;
  updated_at: string;
};

export type ArticleElement = {
  summary: ArticleSummary;
  content: string;
};

// category.json・tag.json の 1 件
export type ClassificationWithPosts = Classification & {
  posts: ArticleSummary[];
};

export type ClassificationKind = 'category' | 'tag';
