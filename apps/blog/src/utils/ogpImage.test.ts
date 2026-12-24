import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import {
  OGP_SIZE,
  ogpImagePath,
  readFileBytes,
  renderArticleImage,
  renderIconImage,
  toDataUrl
} from './ogpImage';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];
const sizeOf = (png: Uint8Array) => {
  const view = new DataView(png.buffer, png.byteOffset);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};

describe('ogpImagePath', () => {
  it('builds the URL path under /ogp with each segment encoded', () => {
    expect(ogpImagePath(['article', 'abc'])).toBe('/ogp/article/abc.png');
    expect(ogpImagePath(['tag', 'c#'])).toBe('/ogp/tag/c%23.png');
  });

  it.each([[[]], [['']], [['..']], [['a/b']]])('rejects %j', (segments) => {
    expect(() => ogpImagePath(segments)).toThrow();
  });
});

describe('renderIconImage', () => {
  it('draws the icon on a 128px square', () => {
    const svg = new TextEncoder().encode(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>'
    );
    const png = renderIconImage(svg, 'icon.svg', 'white');
    expect([...png.subarray(0, 4)]).toEqual(PNG_SIGNATURE);
    expect(sizeOf(png)).toEqual(OGP_SIZE.icon);
  });
});

describe('renderArticleImage', () => {
  it('draws the article card at 1200 x 630', async () => {
    const assets = join(process.cwd(), 'src', 'assets', 'ogp');
    const pixel = toDataUrl(
      await readFileBytes(join(assets, 'pablo-ogp.png')),
      'image/png'
    );
    const png = await renderArticleImage('題名', {
      font: await readFileBytes(join(assets, 'NotoSansJP-Bold.ttf')),
      base: pixel,
      logo: pixel,
      logoText: 'Webspaces'
    });
    expect([...png.subarray(0, 4)]).toEqual(PNG_SIGNATURE);
    expect(sizeOf(png)).toEqual(OGP_SIZE.large);
  });
});
