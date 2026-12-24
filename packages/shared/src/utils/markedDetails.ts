import type { MarkedExtension, Tokens } from 'marked';

// Zenn と同じ :::details タイトル 〜 ::: の折りたたみ（webspaces の markedDetails と同じ）。
// {open} を付けると開いた状態で出す
interface DetailsToken extends Tokens.Generic {
  type: 'details';
  titleTokens: Tokens.Generic[];
  open: boolean;
  tokens: Tokens.Generic[];
}

const OPEN_TAG = /^ {0,3}:::details(?:\{open\})?(?:[ \t]+(.*))?$/;
const CLOSE_TAG = /^ {0,3}:::[ \t]*$/;

export const markedDetails = (): MarkedExtension => ({
  extensions: [
    {
      name: 'details',
      level: 'block',
      start(src) {
        return src.match(/^ {0,3}:::details/m)?.index;
      },
      tokenizer(src) {
        const lines = src.split('\n');
        const openMatch = OPEN_TAG.exec(lines[0]);
        if (!openMatch) return undefined;

        // 入れ子の :::details を数えて、対応する ::: で閉じる
        let depth = 1;
        let endLine = -1;
        for (let i = 1; i < lines.length; i++) {
          if (OPEN_TAG.test(lines[i])) {
            depth++;
          } else if (CLOSE_TAG.test(lines[i])) {
            depth--;
            if (depth === 0) {
              endLine = i;
              break;
            }
          }
        }
        if (endLine === -1) return undefined;

        const title = (openMatch[1] ?? '').trim() || 'Details';
        const token: DetailsToken = {
          type: 'details',
          raw: lines.slice(0, endLine + 1).join('\n'),
          titleTokens: this.lexer.inlineTokens(title),
          open: lines[0].includes('{open}'),
          tokens: []
        };
        this.lexer.blockTokens(lines.slice(1, endLine).join('\n'), token.tokens);
        return token;
      },
      renderer(token) {
        const t = token as DetailsToken;
        const summary = this.parser.parseInline(t.titleTokens);
        const body = this.parser.parse(t.tokens);
        return `<details${t.open ? ' open' : ''}>\n<summary>${summary}</summary>\n${body}</details>\n`;
      }
    }
  ]
});
