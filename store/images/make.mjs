// 스토어 이미지를 다시 만들어요: node store/images/make.mjs   (저장소 폴더 이름이 bbangtteok-merge여야 해요)
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.wav': 'audio/wav' };
const server = createServer(async (q, a) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[\\/]+/, '');
  if (!/^bbangtteok-merge[\\/]/.test(path)) { a.writeHead(404).end(); return; }
  try { const body = await readFile(join(ROOT, path)); a.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body); } catch { a.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/bbangtteok-merge/store/images/`, wait = ms => new Promise(r => setTimeout(r, ms));

const profile = await mkdtemp(join(tmpdir(), 'bt-store-'));
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-first-run', '--mute-audio', '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const address = await new Promise(r => { let log = ''; edge.stderr.on('data', d => { log += d; const m = /ws:\/\/\S+/.exec(log); if (m) r(m[0]); }); });
const socket = new WebSocket(address), jobs = new Map(); let id = 0;
socket.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('오류', m.params.exceptionDetails.exception?.description); jobs.get(m.id)?.(m.result ?? m); };
await new Promise(r => { socket.onopen = r; });
const send = (method, params = {}, sessionId) => new Promise(r => { jobs.set(++id, r); socket.send(JSON.stringify({ id, method, params, sessionId })); });

// 저장 공간이 서로 섞이지 않게 한 장씩 따로 창을 열어요
async function shoot(name, page, width, height, scale) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, s);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false }, s);
  await send('Page.navigate', { url: base + page }, s);
  let done = false;
  for (let i = 0; i < 90 && !done; i++) { await wait(500); done = (await send('Runtime.evaluate', { expression: 'window.done === true' }, s)).result?.value; }
  const { data } = await send('Page.captureScreenshot', { format: 'png' }, s);
  await writeFile(HERE + name + '.png', Buffer.from(data, 'base64'));
  console.log(name, width * scale + '×' + height * scale, done ? '완성' : '시간 초과');
}
const only = process.argv[2];
await Promise.all([['feature', 'feature.html', 1024, 500, 1], ...[1, 2, 3, 4].map(n => ['screenshot-' + n, 'shot.html?n=' + n, 540, 960, 2])].filter(j => !only || j[0] === only).map(j => shoot(...j)));
await send('Browser.close');
server.close();
