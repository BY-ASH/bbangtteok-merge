import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { makeSw, listFiles } from '../tools/make_sw.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const has = f => existsSync(new URL('../' + f, import.meta.url));

test('설치 정보: 이름, 화면 방향, 아이콘 크기', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.deepEqual([m.name, m.short_name, m.display, m.orientation, m.start_url, m.scope], ['이게머지? 빵떡이지!', '빵떡머지', 'standalone', 'portrait', './', './']);
  for (const { src, sizes } of m.icons) {
    const png = readFileSync(new URL('../' + src, import.meta.url));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes);
  }
});
test('sw.js가 지금 파일들과 똑같이 맞다 (다르면 npm run sw)', () => assert.equal(read('sw.js'), makeSw()));
test('화면과 코드가 부르는 파일이 모두 저장 목록에 있다', () => {
  const files = new Set(listFiles()), wanted = [];
  for (const [, f] of read('index.html').matchAll(/(?:src|href)="\.\/([^"]+)"/g)) wanted.push(f);
  for (const f of listFiles().filter(f => f.startsWith('src/'))) for (const [, p] of read(f).matchAll(/from '(\.[^']+)'/g)) wanted.push(new URL(p, 'http://x/' + f).pathname.slice(1));
  assert.ok(wanted.length > 20); for (const f of wanted) assert.ok(files.has(f) && has(f), f);
});
test('글꼴에 화면 글자가 모두 들어 있다 (다르면 python tools/make_font.py)', () => {
  const css = read('assets/fonts/jua.css'), missing = new Set();
  for (const f of listFiles().filter(f => /^src\/.*\.js$|^index\.html$/.test(f))) for (const c of read(f)) if (/[가-힣]/.test(c) && !css.includes('U+' + c.codePointAt(0).toString(16).toUpperCase())) missing.add(c);
  assert.equal([...missing].join(''), '');
});
