// ページの title（og:title も同じ）。「ページ名 | サイト名」の形で、ページ名がなければサイト名だけ。
// ブログ（webspaces blog）とポートフォリオ（webspaces portfolio）の配下のページはどれもこの形にする
export const pageTitle = (siteTitle: string, title?: string): string => {
  const page = title?.trim();
  return page ? `${page} | ${siteTitle}` : siteTitle;
};
