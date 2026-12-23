// 자동으로 만든 파일(npm run sw). 게임 파일을 통째로 휴대폰에 저장해서 인터넷 없이도 열리게 해요.
// 새 판이 올라오면 전부 다 받은 다음에 한꺼번에 바꿔요. 그래서 옛 파일과 새 파일이 섞이지 않아요.
const MINE = 'bbangtteok-', CACHE = MINE + '08ec3b65e37f';
const FILES = [
  './',
  './assets/bread.webp',
  './assets/fonts/jua-0.woff2',
  './assets/fonts/jua-1.woff2',
  './assets/fonts/jua.css',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/sounds/combo.wav',
  './assets/sounds/drop.wav',
  './assets/sounds/merge.wav',
  './assets/sounds/over.wav',
  './assets/tteok.webp',
  './index.html',
  './manifest.webmanifest',
  './privacy.html',
  './src/art.js',
  './src/config.js',
  './src/fit.js',
  './src/fx.js',
  './src/game.js',
  './src/input.js',
  './src/main.js',
  './src/render/board.js',
  './src/render/bowl.js',
  './src/render/faces.js',
  './src/shapes.js',
  './src/skills.js',
  './src/sound.js',
  './src/sprites.js',
  './src/storage.js',
  './src/themes/bread.js',
  './src/themes/index.js',
  './src/themes/tteok.js',
  './src/ui.js',
  './src/world.js',
  './style.css',
  './vendor/matter.min.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

// 같은 주소에 있는 다른 게임의 저장 파일은 건드리지 않아요.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(MINE) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(request, { ignoreSearch: request.mode === 'navigate' }))
    .then(found => found || fetch(request)));
});
