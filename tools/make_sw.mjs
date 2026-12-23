// 인터넷 없이도 열리게 해 주는 sw.js를 만들어요. 게임 파일을 하나라도 고쳤으면 다시 돌려 주세요:
//   npm run sw
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const all = dir => readdirSync(new URL(dir, ROOT), { withFileTypes: true }).flatMap(f => (f.isDirectory() ? all(`${dir}${f.name}/`) : [dir + f.name]));

export function listFiles() {
  return ['index.html', 'privacy.html', 'style.css', 'manifest.webmanifest', 'vendor/matter.min.js', ...all('src/'), ...all('assets/')]
    .filter(f => !f.endsWith('.txt')).sort();
}

export function makeSw() {
  const files = listFiles(), hash = createHash('sha256');
  for (const f of files) {
    const body = readFileSync(new URL(f, ROOT));
    hash.update(f).update(/\.(html|css|js|webmanifest)$/.test(f) ? body.toString('utf8').replaceAll('\r\n', '\n') : body);
  }
  return `// 자동으로 만든 파일(npm run sw). 게임 파일을 통째로 휴대폰에 저장해서 인터넷 없이도 열리게 해요.
// 새 판이 올라오면 전부 다 받은 다음에 한꺼번에 바꿔요. 그래서 옛 파일과 새 파일이 섞이지 않아요.
const MINE = 'bbangtteok-', VERSION = '${hash.digest('hex').slice(0, 12)}', CACHE = MINE + VERSION;
const FILES = [
  './',
${files.map(f => `  './${f}',`).join('\n')}
];

// 전부 받은 다음에만 저장해요. 하나라도 실패하면 아무것도 바꾸지 않아요.
async function saveAll() {
  const got = await Promise.all(FILES.map(async f => {
    const answer = await fetch(f + '?v=' + VERSION, { cache: 'no-cache' });
    if (!answer.ok) throw new Error(f);
    return [f, answer];
  }));
  const cache = await caches.open(CACHE);
  await Promise.all(got.map(([f, answer]) => cache.put(f, answer)));
}

self.addEventListener('install', e => {
  e.waitUntil(saveAll().then(() => self.skipWaiting()));
});

// 같은 주소에 있는 다른 게임의 저장 파일은 건드리지 않아요.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(MINE) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function answer(e) {
  const { request } = e, page = request.mode === 'navigate', cache = await caches.open(CACHE);
  const found = await cache.match(request, { ignoreSearch: page });
  // 다른 게임이나 휴대폰이 저장 파일을 지웠으면, 게임을 열 때 다시 채워요.
  if (page && !(await cache.match('./index.html'))) e.waitUntil(saveAll().catch(() => {}));
  return found || fetch(request);
}

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  e.respondWith(answer(e).catch(() => fetch(request)));
});
`;
}

if (process.argv[1]?.endsWith('make_sw.mjs')) {
  writeFileSync(new URL('sw.js', ROOT), makeSw());
  console.log('sw.js를 만들었어요. 파일', listFiles().length + '개');
}
