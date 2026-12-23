// 맛보기 화면(임시). 느낌만 확인하는 용도라 5단계에서 진짜 화면으로 바꾸고 지워요.
import { config } from './config.js';
import { themes } from './themes/index.js';
import { createGame, aim, drop, update, inDanger, dangerLeft, pause, resume } from './game.js';
import { itemPose } from './world.js';
import { fitView } from './fit.js';

const VERSION = 'v0.2 맛보기';
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const bar = document.getElementById('bar'), swap = document.getElementById('swap');
let theme = themes.tteok, game, view, held = null, overAt = 0;

function start() {
  game = createGame(theme);
  held = null;
  swap.textContent = theme === themes.tteok ? '빵으로 바꾸기' : '떡으로 바꾸기';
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
}

const gameX = e => (e.clientX - view.offsetX) / view.scale;
canvas.addEventListener('pointerdown', e => {
  if (held) return;
  canvas.setPointerCapture(e.pointerId);
  held = { id: e.pointerId, over: game.phase === 'over', paused: game.phase === 'pause' };
  if (game.phase === 'pause') resume(game);
  aim(game, gameX(e));
});
canvas.addEventListener('pointermove', e => { if (!held || held.id === e.pointerId) aim(game, gameX(e)); });
canvas.addEventListener('pointerup', e => {
  if (held?.id !== e.pointerId) return;
  const { over, paused } = held;
  held = null;
  if (over) { if (performance.now() - overAt > 600) start(); return; }
  if (paused) return; // 이어 하려고 누른 것은 떨어뜨리지 않아요
  aim(game, gameX(e));
  drop(game);
});
canvas.addEventListener('pointercancel', () => { held = null; });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { held = null; pause(game); } });
swap.onclick = () => { theme = theme === themes.tteok ? themes.bread : themes.tteok; start(); };
document.getElementById('again').onclick = start;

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

function drawItem(stage, x, y, angle, scale = 1) {
  const it = theme.items[stage - 1], dark = stage === 6 && theme === themes.bread;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.beginPath();
  it.outline.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  if (it.hole) { ctx.moveTo(it.hole, 0); ctx.arc(0, 0, it.hole, 0, Math.PI * 2); }
  ctx.fillStyle = it.color;
  ctx.fill('evenodd');
  ctx.strokeStyle = 'rgba(90, 60, 40, .55)';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  const ink = dark ? '#fff' : '#4b342c', s = Math.min(it.h / 13, 7), fy = it.hole ? 36 : it.name === '크루아상' ? -14 : 0;
  ctx.fillStyle = ink;
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * s * 2.6, fy, s * 0.8, 0, 7); ctx.fill(); }
  ctx.strokeStyle = ink;
  ctx.lineWidth = s * 0.5;
  ctx.beginPath();
  ctx.arc(0, fy + s * 0.6, s, 0.3, Math.PI - 0.3);
  ctx.stroke();
  if (stage >= 7 && !it.hole) text(it.name, 0, fy + s * 4.5, 20, ink);
  ctx.restore();
}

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
  rounded(24, 20, 250, 88, 24, 'rgba(255,255,255,.88)');
  text('점수', 44, 42, 19, '#8a7a5c', 'left');
  text(game.score.toLocaleString(), 44, 78, 38, '#5b4636', 'left');
  text(VERSION, 262, 42, 15, '#a89a80', 'right');
  rounded(290, 20, 226, 88, 24, 'rgba(255,255,255,.88)');
  const next = theme.items[game.next - 1];
  text('다음', 310, 42, 19, '#8a7a5c', 'left');
  text(next.name, 310, 78, 22, '#5b4636', 'left');
  drawItem(game.next, 456, 64, 0, Math.min(1, 100 / next.w));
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
  for (const item of game.world.items) { const p = itemPose(item); drawItem(item.stage, p.x, p.y, p.angle); }
  ctx.globalAlpha = game.cooldown > 0 ? 0.35 : 1;
  if (game.phase !== 'over') drawItem(game.current, game.aimX, config.dropY, 0);
  ctx.globalAlpha = 1;
  if (danger) { rounded(120, bowl.line - 40, 300, 12, 6, 'rgba(90,60,40,.25)'); rounded(120, bowl.line - 40, 300 * dangerLeft(game), 12, 6, '#e02424'); }
  for (const e of game.effects) {
    const x = Math.max(90, Math.min(450, e.x)), y = e.y - 30 - e.age * 50;
    if (e.combo > 1) text(e.combo + '연속!', x, y - 32, 28, '#ff7f50', 'center', '#fff');
    text('+' + e.points, x, y, 28, '#5b4636', 'center', '#fff');
  }
  if (game.phase === 'over' || game.phase === 'pause') {
    rounded(60, 380, 420, 210, 30, 'rgba(70, 45, 30, .88)');
    const over = game.phase === 'over', best = theme.items[game.topStage - 1];
    text(over ? theme.overText : '잠깐 멈췄어요', 270, 430, 34, '#fff');
    text(`점수 ${game.score.toLocaleString()}${best ? ` · ${game.topStage}단계 ${best.name}` : ''}`, 270, 485, 24, '#ffe9c4');
    text(over ? '누르면 다시 시작해요' : '누르면 이어서 해요', 270, 540, 22, '#fff');
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const before = game.phase;
  update(game, (now - last) / 1000);
  last = now;
  if (before !== 'over' && game.phase === 'over') overAt = now;
  game.sounds.length = 0;
  draw(now);
  requestAnimationFrame(frame);
}

if (new URLSearchParams(location.search).has('debug')) window.__app = { get game() { return game; }, get view() { return view; }, update, drop, aim };
addEventListener('resize', resize);
start();
resize();
requestAnimationFrame(frame);
