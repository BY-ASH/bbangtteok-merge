import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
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
  for (const f of listFiles().filter(f => /^src\/.*\.js$|\.html$/.test(f))) for (const c of read(f).replace(/(^|\s)\/\/\s.*/gm, '')) if (/[가-힣]/.test(c) && !css.includes('U+' + c.codePointAt(0).toString(16).toUpperCase())) missing.add(c);
  assert.equal([...missing].join(''), '');
});

// sw.js를 진짜로 돌려 보는 가짜 브라우저
function fakeWorker() {
  const stores = new Map(), on = {}, state = { online: true, fetched: [] }, key = r => new URL(typeof r === 'string' ? r : r.url, 'http://x/game/').href;
  const open = async name => { if (!stores.has(name)) stores.set(name, new Map()); const m = stores.get(name); return {
    match: async (r, o) => m.get(o?.ignoreSearch ? key(r).split('?')[0] : key(r)), put: async (r, v) => { m.set(key(r), v); } }; };
  const fetch = async r => { if (!state.online) throw new Error('offline'); state.fetched.push(key(r)); return state.bad && key(r).includes(state.bad) ? new Response('', { status: 404 }) : new Response('ok'); };
  const self = { location: { origin: 'http://x' }, addEventListener: (n, f) => { on[n] = f; }, skipWaiting() {}, clients: { claim() {} } };
  const caches = { open, keys: async () => [...stores.keys()], delete: async k => stores.delete(k) };
  runInNewContext(read('sw.js'), { self, caches, fetch, URL, Promise, Error });
  const fire = async (name, extra = {}) => { const jobs = []; let answer; on[name]({ ...extra, waitUntil: p => jobs.push(p), respondWith: p => { answer = p; } }); const result = await answer; await Promise.all(jobs); return result; };
  const page = (path = '', mode = 'navigate') => fire('fetch', { request: { method: 'GET', url: 'http://x/game/' + path, mode } });
  return { stores, state, fire, page, caches };
}
test('sw: 다른 게임이 저장 파일을 지워도, 다시 열면 전부 채워서 인터넷 없이 열린다', async () => {
  const w = fakeWorker(); await w.fire('install'); await w.fire('activate'); w.stores.set('chaltteok-1', new Map()); await w.fire('activate'); assert.ok(w.stores.has('chaltteok-1'));
  for (const k of [...w.stores.keys()]) if (k.startsWith('bbangtteok-')) w.stores.delete(k);
  await w.page('?debug'); w.state.online = false; assert.equal(await (await w.page()).text(), 'ok'); assert.ok((await w.page('src/main.js', 'cors')).ok);
});
test('sw: 하나라도 못 받으면 저장을 시작하지 않고, 저장 공간이 고장 나도 인터넷으로 열린다', async () => {
  const w = fakeWorker(); w.state.bad = 'src/game.js'; await assert.rejects(w.fire('install')); assert.equal([...w.stores.values()].every(m => m.size === 0), true);
  w.caches.open = async () => { throw new Error('고장'); }; assert.ok((await w.page()).ok);
});
test('못 연 까닭에 맞게 알려 준다: 파일을 못 받으면 인터넷, 다른 오류면 문제', () => {
  const code = /<script>([\s\S]*?)<\/script>/.exec(read('index.html'))[1];
  const say = fail => {
    const loading = {}, on = {}, kept = new Map([['bt-tries', '2']]);
    const box = { document: { getElementById: () => loading }, sessionStorage: { getItem: k => kept.get(k), setItem: (k, v) => kept.set(k, v) }, location: { reload() {} }, setTimeout() {}, addEventListener: (n, f) => { on[n] = f; } };
    runInNewContext(code + ';this.loadFailed = loadFailed', box); fail(box, on); return loading.textContent;
  };
  assert.match(say(box => box.loadFailed()), /인터넷/);
  const other = say((_, on) => on.error({ message: 'SyntaxError' })); assert.doesNotMatch(other, /인터넷/); assert.match(other, /다시 열어요/);
});
