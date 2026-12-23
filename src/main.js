// 모두 이어 주는 곳: 화면 맞춤, 손가락, 저장, 소리, 한 장씩 그리기
import './compat.js';
import { config } from './config.js';
import { themes } from './themes/index.js';
import { createGame, aim, drop, update, pause, resume } from './game.js';
import { cancelSkill, gaugeReady } from './skills.js';
import { fitView } from './fit.js';
import { loadSprites } from './sprites.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { createFx, watch, stepFx, confetti } from './fx.js';
import { createUi } from './ui.js';
import { drawGame, drawTitle, forgetScene } from './render/board.js';
import { makeFaces } from './render/faces.js';
import * as storage from './storage.js';

const SAVE_EVERY = 2, OVER_WAIT = 1; // 하던 판을 저장하는 간격, 끝난 뒤 창이 뜰 때까지(초)
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');

let store = null;
try { store = localStorage; } catch { /* 저장 못 해도 게임은 돼요 */ }
let audio = null;
try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* 소리 없이 해요 */ }

const app = {
  themes, titleTheme: themes.bread, screen: 'title', game: createGame(themes.tteok), saved: storage.loadGame(store, themes),
  view: null, fx: createFx(), best: 0, visit: 0, shownAt: -1e9, leaving: false, muted: storage.loadMuted(store), seen: storage.loadSeen(store),
  overLeft: 0, overReady: false, newBest: false, ended: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
};
const sound = createSound(audio, app.muted), input = createInput(app);
let record = { best: 0, top: 0 }, saveLeft = SAVE_EVERY, wasReady = false, still = '';

function begin(game) {
  Object.assign(app, { game, screen: 'game', saved: null, fx: createFx(), overReady: false, newBest: false, ended: false });
  record = { best: storage.loadBest(store, game.theme.id), top: Math.max(storage.loadTop(store, game.theme.id), game.topStage) };
  app.best = record.best;
  wasReady = gaugeReady(game.skills);
  input.cancel();
  ui.quiet();
  enterHistory();
}
function keepRecord({ theme, score, topStage }) {
  storage.saveBest(store, theme.id, score);
  storage.saveTop(store, theme.id, topStage);
}
// 처음 화면이 뜨자마자 따라 눌린 손가락은 무시해요.
const tooSoon = () => performance.now() - app.shownAt < 350;
function vibrate(ms) {
  if (!app.muted) try { navigator.vibrate?.(ms); } catch { /* 괜찮아요 */ }
}

const ui = createUi({
  get screen() { return app.screen; }, get game() { return app.game; }, get saved() { return app.saved; }, get muted() { return app.muted; },
  get overReady() { return app.overReady; }, get newBest() { return app.newBest; }, get seen() { return app.seen; }, get visit() { return app.visit; },
  themes,
  best: id => storage.loadBest(store, id),
  top: id => Math.max(storage.loadTop(store, id), app.screen === 'game' && app.game.theme.id === id ? app.game.topStage : 0),
  tap: () => sound.play([{ name: 'tap' }]),
  play(theme) {
    if (tooSoon()) return;
    if (app.saved) keepRecord(app.saved);
    storage.clearGame(store);
    begin(createGame(theme));
  },
  resumeSaved() {
    if (tooSoon()) return;
    begin(app.saved);
    resume(app.game);
  },
  resume: () => resume(app.game),
  restart() {
    keepRecord(app.game);
    storage.clearGame(store);
    begin(createGame(app.game.theme));
  },
  goTitle: () => leaveHistory(),
  toggleSound() {
    app.muted = !app.muted;
    storage.saveMuted(store, app.muted);
    sound.setMuted(app.muted);
    sound.play([{ name: 'tap' }]);
  },
});

// 처음 화면으로. 끝나지 않은 판은 남겨 두고 이어 할 수 있게 해요.
function showTitle() {
  const { game } = app;
  if (game.phase === 'over' || !game.world.items.length) {
    storage.clearGame(store);
    app.saved = null;
  } else {
    pause(game);
    storage.saveGame(store, game);
    app.saved = game;
  }
  app.titleTheme = game.theme;
  app.screen = 'title';
  app.visit++;
  app.shownAt = performance.now();
  input.cancel();
  ui.quiet();
}

// 휴대폰의 뒤로 가기: 게임 중이면 멈추기, 고르는 중이면 취소, 멈췄거나 끝났으면 처음 화면
function enterHistory() {
  if (!history.state?.playing) history.pushState({ playing: true }, '');
}
function leaveHistory() {
  if (app.leaving) return; // 빠르게 두 번 눌러도 한 번만
  if (history.state?.playing) { app.leaving = true; history.back(); } else showTitle();
}
addEventListener('popstate', () => {
  if (app.screen !== 'game') return;
  const { phase } = app.game;
  if (app.leaving || phase === 'pause' || phase === 'over') { app.leaving = false; showTitle(); return; }
  if (phase === 'play') pause(app.game); else cancelSkill(app.game);
  enterHistory();
});

function resize() {
  const css = getComputedStyle($('safe')), w = canvas.clientWidth, h = canvas.clientHeight, view = fitView(w, h, parseFloat(css.paddingTop) || 0, parseFloat(css.paddingBottom) || 0);
  view.dpr = Math.min(2, devicePixelRatio || 1);
  app.view = view;
  still = '';
  canvas.width = Math.round(w * view.dpr);
  canvas.height = Math.round(h * view.dpr);
  const place = (id, x, y) => { $(id).style.left = view.offsetX + x * view.scale + 'px'; $(id).style.top = view.offsetY + y * view.scale + 'px'; };
  place('bar', 16, view.barDy + 956 - Math.min(20, (view.viewH - 960) / 4)); // 키 큰 화면에서는 바닥에서 조금 띄워요
  $('bar').style.width = 508 * view.scale + 'px';
  place('menu', 487, view.topY + 62);
  place('coach', 270, view.bowlDy + 400);
  place('banner', 270, view.bowlDy + 292);
  place('say', 270, view.bowlDy + 380);
  // 화면을 둘로 나눠 쓸 때는 휴대폰이 서 있어도 가로로 넓을 수 있어요.
  const lying = screen.orientation ? screen.orientation.type.startsWith('landscape') : true;
  const sideways = lying && w > h && h < 480 && matchMedia('(pointer: coarse)').matches;
  $('rotate').hidden = !sideways;
  if (sideways) { input.cancel(); pause(app.game); }
}

const gameX = e => (e.clientX - app.view.offsetX) / app.view.scale;
const gameY = e => (e.clientY - app.view.offsetY) / app.view.scale - app.view.bowlDy;
canvas.addEventListener('pointerdown', e => {
  if (app.screen !== 'game') return;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* 괜찮아요 */ }
  input.down(e.pointerId, gameX(e));
});
canvas.addEventListener('pointermove', e => { if (app.screen === 'game') input.move(e.pointerId, gameX(e)); });
canvas.addEventListener('pointerup', e => input.up(e.pointerId, gameX(e), gameY(e)));
for (const name of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(name, e => input.cancel(e.pointerId));
$('menu').onclick = () => { sound.play([{ name: 'tap' }]); cancelSkill(app.game); pause(app.game); };
// 그릇을 누르고 있는 동안 다른 손가락이 버튼을 눌러도 무시해요.
document.addEventListener('click', e => { if (input.holding) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('pointerup', () => sound.wake(), true);
for (const name of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(name, e => e.preventDefault());

// 뒤에 있는 동안 휴대폰이 그림을 지웠을 수 있어서, 돌아오면 다시 그려요.
function repaint() {
  still = '';
  forgetScene();
  makeFaces();
}
function leave() {
  input.cancel();
  if (app.screen === 'game') {
    pause(app.game);
    storage.saveGame(store, app.game);
  }
  sound.sleep();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else repaint(); });
addEventListener('pageshow', repaint);
canvas.addEventListener('contextrestored', repaint);
addEventListener('pagehide', leave);
addEventListener('resize', resize);

function play(dt) {
  const { game } = app;
  update(game, dt);
  if (game.phase === 'play' && (saveLeft -= dt) <= 0) {
    saveLeft = SAVE_EVERY;
    storage.saveGame(store, game);
  }
  if (!app.seen && game.score > 0) {
    app.seen = true;
    storage.saveSeen(store);
  }
  if (game.topStage > record.top) {
    record.top = game.topStage;
    storage.saveTop(store, game.theme.id, game.topStage);
    if (game.topStage >= config.celebrateFrom) {
      ui.celebrate(game.theme, game.topStage);
      confetti(app.fx, 270, 420);
      game.sounds.push({ name: 'fanfare' });
      vibrate([20, 40, 30]);
    }
  }
  const ready = gaugeReady(game.skills);
  if (ready && !wasReady) {
    ui.say('스킬을 쓸 수 있어요!');
    game.sounds.push({ name: 'ready' });
  }
  wasReady = ready;
  if (game.phase === 'over' && !app.ended) {
    app.ended = true;
    app.overLeft = OVER_WAIT;
    app.newBest = game.score > record.best;
    keepRecord(game);
    storage.clearGame(store);
    vibrate(80);
  }
  if (game.phase === 'over' && !app.overReady && (app.overLeft -= dt) <= 0) app.overReady = true;
  watch(app.fx, game);
  if (game.phase !== 'pause') stepFx(app.fx, dt);
  if (game.sounds.some(s => s.name === 'merge' && s.stage >= 6)) vibrate(18);
  sound.play(game.sounds);
  game.sounds.length = 0;
}

let last = 0, titleDrawn = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(config.maxDt, (now - last) / 1000);
  last = now;
  if (app.screen === 'title') {
    ui.sync();
    // 처음 화면은 1초에 30장이면 충분해요. 움직임 줄이기를 켠 휴대폰에서는 한 번만 그려요.
    if (app.calm ? still === 'title' : now - titleDrawn < 30) return;
    still = 'title';
    titleDrawn = now;
    drawTitle(ctx, canvas, app, app.calm ? 0 : now);
    return;
  }
  play(dt);
  ui.sync();
  // 창이 떠 있는 동안에는 달라진 것이 있을 때만 그려서 배터리를 아껴요.
  const { phase } = app.game, key = ['pause', 'choose', 'pickItem'].includes(phase) || (app.overReady && !app.game.effects.length && !app.fx.bits.length) ? phase : '';
  if (key && key === still) return;
  still = key;
  drawGame(ctx, canvas, app, now);
}

const FONT_WAIT = 4000;
const loading = $('loading');
function load() {
  loading.onclick = null;
  loading.textContent = '떡이랑 빵을 굽고 있어요…';
  const font = Promise.race([document.fonts.load("20px 'Jua'", '떡빵1').catch(() => {}), new Promise(r => setTimeout(r, FONT_WAIT))]);
  Promise.all([loadSprites(themes), font]).then(() => {
    loading.hidden = true;
    gameStarted(); // index.html에 있어요
    last = performance.now();
    requestAnimationFrame(frame);
    sound.load(name => fetch(`assets/sounds/${name}.wav`).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }));
  }, () => {
    loading.textContent = '그림을 불러오지 못했어요. 누르면 다시 해 볼게요';
    loading.onclick = load;
  });
}

if (new URLSearchParams(location.search).has('debug')) window.__app = Object.assign(app, { update, drop, aim, sound, audio });
// 인터넷 없이 열기. 새 판을 다 받았는데 아직 시작 전이면 바로 새 판으로 바꿔요.
if ('serviceWorker' in navigator && (!['localhost', '127.0.0.1'].includes(location.hostname) || new URLSearchParams(location.search).has('sw'))) {
  const hadOld = navigator.serviceWorker.controller !== null;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadOld && app.visit === 0 && app.screen === 'title') location.reload(); });
  navigator.serviceWorker.register('./sw.js').catch(() => { /* 저장을 못 해도 게임은 돼요 */ });
}
if (history.state?.playing) history.back(); // 하던 중에 다시 열렸으면 뒤로 가기 기록을 처음 화면으로 맞춰요
ui.menuIcon();
resize();
load();
