import githubLogo from 'shared/img/icon/services/github-logo.png';
import qiitaLogo from 'shared/img/icon/services/qiita-logo.png';
import xLogo from 'shared/img/icon/services/x-logo.png';
import zennLogo from 'shared/img/icon/services/zenn-logo.png';
import portfolioIcon from 'shared/img/icon/utils/prof.png';
import profileImg from 'shared/img/icon/utils/prof2.png';

// MonoKit のサーバー。リンクカード（mk-link-card の ogp-origin）はここの /api/ogp から OGP を読む
const MONO_KIT_ORIGIN = 'https://mono-kit.taka1156.site';

// MonoKit の配布物（components.js・tokens.css）
const MONO_KIT_URL = `${MONO_KIT_ORIGIN}/cp`;

const SITE_TITLE = 'webspaces blog';

const SITE_DESCRIPTION =
  'taka1156のブログ。TSやGo、electron、Reactなど技術関連の記事を更新中';

const ROUTES = [
  { name: 'Top', href: '/' },
  { name: 'Category', href: '/categories/' },
  { name: 'Tag', href: '/tags/' },
  { name: 'Profile', href: '/profile/' }
] as const;

const COPYRIGHT_URL = 'https://policy.taka1156.site/';

const PORTFOLIO_URL = 'https://www.taka1156.site';

// 画像は packages/shared のもの（ポートフォリオと共用）。monochrome: 黒一色のロゴ。文字色で描いてダーク / ライトの両方で見えるようにする
const SNS_ICONS: {
  name: string;
  img: string;
  monochrome?: boolean;
  link: string;
}[] = [
  {
    name: 'GitHub',
    img: githubLogo.src,
    monochrome: true,
    link: 'https://github.com/taka1156'
  },
  {
    name: 'Qiita',
    img: qiitaLogo.src,
    link: 'https://qiita.com/taka_1156'
  },
  {
    name: 'X',
    img: xLogo.src,
    monochrome: true,
    link: 'https://x.com/taka_1156'
  },
  {
    name: 'Zenn',
    img: zennLogo.src,
    link: 'https://zenn.dev/taka_1156'
  },
  {
    name: 'Portfolio',
    img: portfolioIcon.src,
    link: PORTFOLIO_URL
  }
];

const PROFILE = {
  img: profileImg.src,
  introduce:
    'Webエンジニア経験は6年目になります。最近は、GoやReact系技術を中心に活動しています。'
} as const;

const GITHUB_CONTRIBUTION_IMG = {
  src: 'https://ghchart.rshah.org/taka1156',
  alt: "taka1156's Github chart"
} as const;

export {
  MONO_KIT_ORIGIN,
  MONO_KIT_URL,
  SITE_TITLE,
  SITE_DESCRIPTION,
  ROUTES,
  COPYRIGHT_URL,
  PORTFOLIO_URL,
  SNS_ICONS,
  PROFILE,
  GITHUB_CONTRIBUTION_IMG
};
