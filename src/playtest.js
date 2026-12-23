// 맛보기 화면(임시). 느낌만 확인하는 용도라 5단계에서 진짜 화면으로 바꾸고 지워요.
import { config } from './config.js';
import { themes } from './themes/index.js';
import { createGame, aim, drop, update, inDanger, dangerLeft, pause, resume } from './game.js';
import { itemPose } from './world.js';
import { SKILLS, gaugeNeed, gaugeReady, openCard, openGauge, chooseSkill, pickSkillStage, cancelSkill } from './skills.js';
import { fitView } from './fit.js';
import { loadSprites, drawSprite } from './sprites.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { loadBest, saveBest, saveTop, loadMuted, saveMuted, saveGame, loadGame, clearGame } from './storage.js';

const VERSION = 'v0.5';
const SAVE_EVERY = 2; // 하던 판을 저장하는 간격(초)
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const [bar, cardButton, gaugeButton, menuButton, panel] = ['bar', 'card', 'gauge', 'menu', 'panel'].map(id => document.getElementById(id));
let store = null;
try { store = localStorage; } catch { /* 저장 못 해도 게임은 돼요 */ }
let theme = themes.tteok, game, view, best = 0, menuOpen = false, shown = '', drawn = '', saveLeft = SAVE_EVERY, restored = false;

let audio = null;
try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* 소리 없이 해요 */ }
let muted = loadMuted(store);
const sound = createSound(audio, muted);

const app = { get game() { return game; }, overAt: 0, restart: () => start() };
const input = createInput(app);

function begin(next) {
  game = next;
  theme = game.theme;
  best = loadBest(store, theme.id);
  menuOpen = false;
  input.cancel();
}
function start(nextTheme = theme) {
  restored = false;
  clearGame(store);
  begin(createGame(nextTheme));
}
// 판이 끝나거나 그만둘 때 기록을 남겨요.
function record() {
  saveBest(store, theme.id, game.score);
  saveTop(store, theme.id, game.topStage);
}

function resize() {
  const css = getComputedStyle(document.getElementById('safe')), w = canvas.clientWidth, h = canvas.clientHeight;
  const bottom = parseFloat(css.paddingBottom) || 0;
  view = fitView(w, h, parseFloat(css.paddingTop) || 0, bottom);
  view.dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(w * view.dpr);
  canvas.height = Math.round(h * view.dpr);
  bar.style.left = bar.style.right = view.offsetX + 20 * view.scale + 'px';
  bar.style.top = view.offsetY + (954 + view.barDy) * view.scale - 48 + 'px';
  menuButton.style.left = view.offsetX + 516 * view.scale - 44 + 'px';
  menuButton.style.top = view.offsetY + (64 + view.topY) * view.scale - 22 + 'px';
}

const gameX = e => (e.clientX - view.offsetX) / view.scale;
const gameY = e => (e.clientY - view.offsetY) / view.scale - view.bowlDy;
canvas.addEventListener('pointerdown', e => {
  try { canvas.setPointerCapture(e.pointerId); } catch { /* 괜찮아요 */ }
  input.down(e.pointerId, gameX(e));
});
canvas.addEventListener('pointermove', e => input.move(e.pointerId, gameX(e)));
canvas.addEventListener('pointerup', e => input.up(e.pointerId, gameX(e), gameY(e), performance.now()));
for (const name of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(name, e => input.cancel(e.pointerId));
// 그릇을 누르고 있는 동안 다른 손가락이 버튼을 눌러도 무시해요.
document.addEventListener('click', e => { if (input.holding) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('pointerup', () => sound.wake(), true);
for (const name of ['contextmenu', 'gesturestart']) document.addEventListener(name, e => e.preventDefault());

function leave() {
  input.cancel();
  pause(game);
  saveGame(store, game);
  sound.sleep();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
addEventListener('pagehide', leave);
cardButton.onclick = () => openCard(game);
gaugeButton.onclick = () => openGauge(game);
menuButton.onclick = () => { if (game.phase === 'play') pause(game); menuOpen = true; };

// 버튼과 고르기 창. 내용이 바뀔 때만 다시 만들어요.
function syncButtons() {
  const { skills, phase } = game, ready = gaugeReady(skills), danger = inDanger(game), need = gaugeNeed(skills);
  const target = phase === 'target', skill = SKILLS.find(s => s.id === skills.card);
  bar.hidden = phase === 'over';
  cardButton.innerHTML = target ? '취소' : skill ? `<small>시작 카드</small>${skill.name}` : '<small>시작 카드</small>사용함';
  cardButton.disabled = !target && (!skill || phase !== 'play');
  cardButton.onclick = () => (target ? cancelSkill(game) : openCard(game));
  gaugeButton.textContent = target ? (skills.active.id === 'grow' ? '키우고 싶은 것을 누르세요' : '빼고 싶은 것을 누르세요') : ready ? '스킬 고르기!' : `스킬 ${skills.gauge}/${need}`;
  gaugeButton.disabled = target || !ready;
  gaugeButton.style.setProperty('--full', target ? '0%' : skills.gauge / need * 100 + '%');
  gaugeButton.classList.toggle('ready', ready && !target);
  gaugeButton.classList.toggle('danger', ready && danger && phase === 'play');
  cardButton.classList.toggle('danger', !!skill && danger && phase === 'play');
}

function syncPanel() {
  const kind = menuOpen ? 'menu' : ['choose', 'pickItem'].includes(game.phase) ? game.phase : '';
  panel.hidden = !kind;
  if (!kind) return;
  const box = panel.firstElementChild;
  const add = (html, onclick, cls = '') => { const b = document.createElement('button'); b.innerHTML = html; b.onclick = onclick; b.className = cls; box.append(b); };
  box.innerHTML = `<h2>${kind === 'menu' ? '잠깐 멈췄어요' : kind === 'choose' ? game.skills.notice?.text ?? '스킬을 하나 고르세요' : '무엇을 2개 뽑을까요?'}</h2>`;
  if (kind === 'menu') {
    add('계속하기', () => { menuOpen = false; resume(game); });
    const other = theme === themes.tteok ? themes.bread : themes.tteok;
    // 하던 판이 있으면 실수로 끝내지 않게 한 번 더 물어봐요.
    const twice = (label, act) => add(label, e => {
      const button = e.currentTarget;
      if (!game.world.items.length || button.dataset.sure) { record(); act(); return; }
      button.dataset.sure = 1;
      button.textContent = '한 번 더 누르면 지금 판이 끝나요';
      button.classList.add('ready');
    });
    twice(other.name + ' 버전으로 바꾸기', () => start(other));
    twice('처음부터 다시', () => start());
    add(muted ? '소리 켜기' : '소리 끄기', () => { muted = !muted; saveMuted(store, muted); sound.setMuted(muted); shown = ''; });
    const version = document.createElement('p');
    version.textContent = VERSION;
    box.append(version);
  } else {
    if (kind === 'choose') for (const s of SKILLS) add(`${s.name}<small>${s.desc}</small>`, () => chooseSkill(game, s.id));
    else theme.items.slice(0, 5).forEach((it, i) => add(`${i + 1}단계 ${it.name}`, () => pickSkillStage(game, i + 1)));
    add('취소', () => cancelSkill(game), 'cancel');
  }
}

function sync() {
  const { skills: s, phase } = game;
  const key = [theme.id, phase, menuOpen, s.card, s.gauge, s.uses, s.active?.id, s.notice?.text, inDanger(game)].join();
  if (key === shown) return;
  shown = key;
  syncButtons();
  syncPanel();
}

function text(s, x, y, size, color, align = 'center', outline) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = size * 0.22; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function rounded(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

const drawItem = (...at) => drawSprite(ctx, theme, ...at);

function draw(now) {
  const { bowl } = config, c = theme.colors, k = view.scale * view.dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, c.bgTop);
  g.addColorStop(1, c.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(k, 0, 0, k, view.offsetX * view.dpr, view.offsetY * view.dpr);

  ctx.save();
  ctx.translate(0, view.topY);
  rounded(24, 20, 222, 88, 24, 'rgba(255,255,255,.88)');
  text('점수', 44, 42, 19, '#8a7a5c', 'left');
  text(game.score.toLocaleString(), 44, 78, 38, '#5b4636', 'left');
  text('최고 ' + Math.max(best, game.score).toLocaleString(), 234, 42, 16, '#a8876a', 'right');
  rounded(256, 20, 186, 88, 24, 'rgba(255,255,255,.88)');
  const next = theme.items[game.next - 1];
  text('다음', 272, 42, 19, '#8a7a5c', 'left');
  text(next.name, 272, 78, 20, '#5b4636', 'left');
  drawItem(game.next, 390, 64, 0, Math.min(1.3, 84 / next.w, 72 / next.h));
  ctx.restore();

  ctx.save();
  ctx.translate(0, view.bowlDy);
  rounded(18, bowl.line - 10, 504, bowl.floor - bowl.line + 42, 30, c.rimDark);
  rounded(26, bowl.line - 10, 488, bowl.floor - bowl.line + 32, 26, c.rim);
  rounded(bowl.left, bowl.line - 24, bowl.right - bowl.left, bowl.floor - bowl.line + 24, 8, c.inside);
  const danger = inDanger(game), lit = danger && Math.floor(now / 500 * config.blinkHz) % 2 === 0;
  ctx.strokeStyle = lit ? '#e02424' : '#e88a7a';
  ctx.lineWidth = lit ? 7 : 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(46, bowl.line);
  ctx.lineTo(494, bowl.line);
  ctx.stroke();
  if (game.phase === 'play' && game.cooldown === 0) {
    ctx.strokeStyle = 'rgba(130, 95, 70, .4)';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 12]);
    ctx.beginPath();
    ctx.moveTo(game.aimX, config.dropY + 36);
    ctx.lineTo(game.aimX, bowl.floor);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const wobble = game.skills.shakeLeft > 0 ? Math.sin(now / 40) * 5 : 0, target = game.phase === 'target';
  const cannot = item => game.skills.active?.id === 'grow' && item.stage > config.growMaxStage;
  for (const item of game.world.items) {
    const p = itemPose(item);
    ctx.globalAlpha = target && cannot(item) ? 0.3 : 1;
    drawItem(item.stage, p.x + wobble, p.y, p.angle);
  }
  ctx.globalAlpha = game.cooldown > 0 ? 0.35 : 1;
  if (game.phase !== 'over') drawItem(game.current, game.aimX, config.dropY, 0);
  ctx.globalAlpha = 1;
  if (danger) { rounded(120, bowl.line - 40, 300, 12, 6, 'rgba(90,60,40,.25)'); rounded(120, bowl.line - 40, 300 * dangerLeft(game), 12, 6, '#e02424'); }
  for (const e of game.effects) {
    const x = Math.max(90, Math.min(450, e.x)), y = e.y - 30 - e.age * 50;
    if (e.combo > 1) text(e.combo + '연속!', x, y - 32, 28, '#ff7f50', 'center', '#fff');
    text('+' + e.points, x, y, 28, '#5b4636', 'center', '#fff');
  }
  if (game.skills.notice) { rounded(90, 470, 360, 60, 30, 'rgba(70, 45, 30, .88)'); text(game.skills.notice.text, 270, 501, 23, '#fff'); }
  if (game.phase === 'over' || (game.phase === 'pause' && !menuOpen)) {
    rounded(60, 380, 420, 210, 30, 'rgba(70, 45, 30, .88)');
    const over = game.phase === 'over', made = theme.items[game.topStage - 1];
    text(over ? theme.overText : restored ? '하던 판이 남아 있어요' : '잠깐 멈췄어요', 270, 430, 34, '#fff');
    if (over && game.score > best) text('새 최고 점수!', 270, 354, 34, '#ff7f50', 'center', '#fff');
    text(`점수 ${game.score.toLocaleString()}${made ? ` · ${game.topStage}단계 ${made.name}` : ''}`, 270, 485, 24, '#ffe9c4');
    text(over ? '누르면 다시 시작해요' : '누르면 이어서 해요', 270, 540, 22, '#fff');
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const before = game.phase, dt = (now - last) / 1000;
  last = now;
  update(game, dt);
  if (game.phase === 'play') {
    restored = false;
    saveLeft -= dt;
    if (saveLeft <= 0) { saveLeft = SAVE_EVERY; saveGame(store, game); }
  }
  if (before !== 'over' && game.phase === 'over') {
    app.overAt = now;
    record();
    clearGame(store);
  }
  sound.play(game.sounds);
  game.sounds.length = 0;
  sync();
  // 멈춘 동안에는 달라진 것이 있을 때만 그려서 배터리를 아껴요.
  const still = game.phase === 'pause' ? [theme.id, menuOpen, canvas.width, canvas.height, view.scale].join() : '';
  if (still && still === drawn) return;
  drawn = still;
  draw(now);
}

if (new URLSearchParams(location.search).has('debug')) window.__app = { get game() { return game; }, get view() { return view; }, update, drop, aim, sound, audio };
addEventListener('resize', () => { resize(); drawn = ''; });
const saved = loadGame(store, themes);
if (saved) { restored = true; begin(saved); } else start();
resize();

const loading = document.getElementById('loading');
function load() {
  loading.onclick = null;
  loading.textContent = '떡이랑 빵을 굽고 있어요…';
  loadSprites(themes, VERSION).then(() => {
    loading.hidden = true;
    gameStarted(); // index.html에 있어요
    last = performance.now();
    requestAnimationFrame(frame);
    sound.load(name => fetch(`assets/sounds/${name}.wav?v=${VERSION}`).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }));
  }, () => {
    loading.textContent = '그림을 불러오지 못했어요. 누르면 다시 해 볼게요';
    loading.onclick = load;
  });
}
load();
