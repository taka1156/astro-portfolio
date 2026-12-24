// R2 の cms バケット（portfolio/contents/*.json）の形。webspaces の brite.d.ts と同じ
export type ArticleClassified = {
  name: string;
  image: string;
  posts: ArticleSummary[];
};

export type ArticleSummary = {
  slug: string;
  title: string;
  thumbnail: string;
  description?: string;
  category: ArticleClassified;
  tags: ArticleClassified[];
  created_at: string;
  updated_at: string;
};

export type ArticleElement = {
  summary: ArticleSummary;
  content: string;
};

export type Skill = {
  name: string;
  image: string;
  count: number;
};
