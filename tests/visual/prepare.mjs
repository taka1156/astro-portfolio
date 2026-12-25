// 見た目の差分テストの前に、tests/visual/fixtures/ のサンプルの記事・制作物を各アプリの public/ に置く
// （pnpm sync と同じ場所。本物のデータは記事が増えるたびに画像が変わるので、テストでは固定のサンプルを使う）。
// public/blog/・public/portfolio/ に pnpm sync したデータがあるときは、上書きせずに止める
import { cpSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');
const MARKER = '.visual-fixtures';

for (const [app, namespace] of [
  ['blog', 'blog'],
  ['portfolio', 'portfolio']
]) {
  const target = join(ROOT, 'apps', app, 'public', namespace);
  if (existsSync(target) && !existsSync(join(target, MARKER))) {
    console.error(
      `${target} に pnpm sync したデータがあります。消さないように止めました。退避してからもう一度回してください`
    );
    process.exit(1);
  }
  rmSync(target, { recursive: true, force: true });
  cpSync(join(import.meta.dirname, 'fixtures', namespace), target, {
    recursive: true
  });
  writeFileSync(join(target, MARKER), '');
}
