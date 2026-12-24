import type { MarkedExtension } from 'marked';

// 「##」の後が全角スペース（U+3000）の行も見出しにする。
// marked（CommonMark）は # の後に半角スペースかタブがないと見出しにしないため、cms の記事
// （テンプレートの「関連リンク」の見出しなど）が「##」付きの文字のまま出ていた。
// コードブロック（``` と ~~~）の中は変えない
const FULL_WIDTH_HEADING = /^( {0,3}#{1,6})\u3000+/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

export const fixFullWidthHeadings = (md: string): string => {
  let fence: string | undefined;
  return md
    .split('\n')
    .map((line) => {
      const marker = FENCE.exec(line)?.[1];
      if (marker) {
        if (fence === undefined) fence = marker;
        else if (marker[0] === fence[0] && marker.length >= fence.length)
          fence = undefined;
        return line;
      }
      return fence === undefined ? line.replace(FULL_WIDTH_HEADING, '$1 ') : line;
    })
    .join('\n');
};

export const markedFullWidthHeading = (): MarkedExtension => ({
  hooks: {
    preprocess: fixFullWidthHeadings
  }
});
