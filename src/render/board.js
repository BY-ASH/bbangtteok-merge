// 게임 화면 그리기. 상태를 읽기만 하고 바꾸지 않아요.
import { config } from '../config.js';
import { itemPose } from '../world.js';
import { inDanger, dangerLeft } from '../game.js';
import { bounce, mood, ghostLeft, ringPart } from '../fx.js';
import { drawItem } from '../sprites.js';
import { paintScene } from './bowl.js';

const FONT = "'Jua', system-ui, sans-serif";
const INK = '#5b3d2e', SOFT = '#a07f68';

export function text(ctx, words, x, y, size, color, { align = 'center', outline, max } = {}) {
  ctx.font = `400 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = size * 0.24;
    ctx.lineJoin = 'round';
    ctx.strokeText(words, x, y, max);
  }
  ctx.fillStyle = color;
  ctx.fillText(words, x, y, max);
}

function pill(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function card(ctx, x, y, w, h) {
  pill(ctx, x, y + 4, w, h, 24, 'rgba(120, 75, 45, .16)');
  pill(ctx, x, y, w, h, 24, 'rgba(255, 255, 255, .93)');
}

let scene = null, sceneKey = '';
export const forgetScene = () => { sceneKey = ''; };
function drawScene(ctx, canvas, theme, view, withBowl) {
  const key = [theme.id, canvas.width, canvas.height, view.scale, view.bowlDy, withBowl].join();
  if (key !== sceneKey) {
    scene = paintScene(canvas, theme, view, withBowl);
    sceneKey = key;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(scene, 0, 0);
}

const gameSpace = (ctx, view, dy = 0) => {
  const k = view.scale * view.dpr;
  ctx.setTransform(k, 0, 0, k, view.offsetX * view.dpr, (view.offsetY + dy * view.scale) * view.dpr);
};

function drawHud(ctx, { game, view, best }) {
  gameSpace(ctx, view, view.topY);
  card(ctx, 20, 16, 226, 92);
  text(ctx, '점수', 40, 40, 19, SOFT, { align: 'left' });
  text(ctx, '최고 ' + Math.max(best, game.score).toLocaleString(), 230, 40, 17, SOFT, { align: 'right', max: 140 });
  text(ctx, game.score.toLocaleString(), 40, 78, 40, INK, { align: 'left', max: 190 });
  card(ctx, 256, 16, 186, 92);
  const next = game.theme.items[game.next - 1];
  text(ctx, '다음', 274, 40, 19, SOFT, { align: 'left' });
  text(ctx, next.name, 274, 78, 21, INK, { align: 'left', max: 68 });
  drawItem(ctx, game.theme, game.next, 391, 62, { scale: Math.min(1.1, 84 / next.w, 74 / next.h) });
}

function drawLine(ctx, game, now, danger) {
  const { bowl } = config, lit = danger && Math.floor(now / 500 * config.blinkHz) % 2 === 0;
  ctx.strokeStyle = lit ? '#e02424' : danger ? '#f07b6b' : 'rgba(232, 122, 104, .75)';
  ctx.lineWidth = danger ? 6 : 3.5;
  ctx.lineCap = 'round';
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(bowl.left + 10, bowl.line);
  ctx.lineTo(bowl.right - 8, bowl.line);
  ctx.stroke();
  if (game.phase === 'play' && game.cooldown === 0) {
    ctx.strokeStyle = 'rgba(130, 90, 65, .32)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([2, 13]);
    ctx.beginPath();
    ctx.moveTo(game.aimX, config.dropY + game.theme.items[game.current - 1].h / 2 + 12);
    ctx.lineTo(game.aimX, bowl.floor - 4);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawItems(ctx, { game, fx }, now) {
  const wobble = game.skills.shakeLeft > 0 ? Math.sin(now / 40) * 4 : 0;
  const target = game.phase === 'target', grow = game.skills.active?.id === 'grow';
  for (const g of fx.ghosts) {
    const k = ghostLeft(g);
    ctx.globalAlpha = k;
    drawItem(ctx, game.theme, g.stage, g.to.x + (g.x - g.to.x) * k, g.to.y + (g.y - g.to.y) * k, { angle: g.angle, scale: 0.55 + 0.45 * k, mood: 'happy' });
  }
  for (const item of game.world.items) {
    const p = itemPose(item), can = target && (!grow || item.stage <= config.growMaxStage);
    ctx.globalAlpha = target && !can ? 0.3 : 1;
    const pulse = can ? 1 + Math.sin(now / 160 + item.id) * 0.03 : 1, face = game.phase === 'over' ? 'worry' : mood(item, now / 1000);
    drawItem(ctx, game.theme, item.stage, p.x + wobble, p.y, { angle: p.angle, scale: pulse, pop: bounce(item), mood: face });
  }
  ctx.globalAlpha = 1;
}

function drawHeld(ctx, { game }, now) {
  if (game.phase === 'over') return;
  // 떨어뜨린 뒤에는 다음 것이 뿅 하고 나타나요.
  const k = 1 - game.cooldown / config.cooldown, size = k >= 1 ? 1 : Math.max(0.01, 1 - (1 - k) ** 2 + Math.sin(k * Math.PI) * 0.12);
  ctx.globalAlpha = 0.35 + 0.65 * k;
  drawItem(ctx, game.theme, game.current, game.aimX, config.dropY + Math.sin(now / 420) * 2.5, { scale: size, mood: mood({ id: game.dealt, age: 9, over: 0 }, now / 1000) });
  ctx.globalAlpha = 1;
}

function drawEffects(ctx, { game, fx }) {
  for (const r of fx.rings) {
    const k = ringPart(r);
    ctx.globalAlpha = (1 - k) * 0.75;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 9 * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.size * (0.6 + 0.75 * k), 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const b of fx.bits) {
    ctx.globalAlpha = Math.min(1, (b.life - b.age) * 5);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.r, b.r * 0.72, b.spin + b.age * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const e of game.effects) {
    if (!e.points) continue;
    const k = e.age / config.effectTime, x = Math.max(100, Math.min(440, e.x)), y = Math.max(config.bowl.line - 20, e.y - 26 - 55 * (1 - (1 - k) ** 3));
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 3);
    ctx.translate(x, y);
    const size = Math.min(1, 0.4 + e.age * 8);
    ctx.scale(size, size);
    if (e.combo > 1) text(ctx, e.combo + '연속!', 0, -36, 27 + Math.min(5, e.combo) * 2, e.combo > 3 ? '#ff5d7a' : '#ff8a3d', { outline: '#fff' });
    text(ctx, '+' + e.points, 0, 0, 27 + Math.min(12, e.stage * 1.4), INK, { outline: '#fff' });
    ctx.restore();
  }
}

function drawWarning(ctx, game) {
  const { bowl } = config, left = dangerLeft(game), glow = ctx.createLinearGradient(0, bowl.line - 22, 0, bowl.line + 150);
  glow.addColorStop(0, `rgba(240, 50, 40, ${0.12 + (1 - left) * 0.25})`);
  glow.addColorStop(1, 'rgba(240, 50, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(bowl.left, bowl.line - 22, bowl.right - bowl.left, 172);
}
function drawTimer(ctx, game) {
  const y = config.bowl.line - 44;
  pill(ctx, 116, y - 3, 308, 18, 9, '#fff');
  pill(ctx, 120, y, 300, 12, 6, 'rgba(150, 90, 70, .22)');
  pill(ctx, 120, y, Math.max(12, 300 * dangerLeft(game)), 12, 6, '#e8372f');
}

export function drawGame(ctx, canvas, app, now) {
  const { game, view, fx } = app, danger = inDanger(game) && game.phase !== 'over';
  drawScene(ctx, canvas, game.theme, view, true);
  const shake = app.calm ? 0 : fx.shake * 7;
  gameSpace(ctx, view, view.bowlDy);
  ctx.translate(Math.sin(now / 17) * shake, Math.cos(now / 13) * shake);
  if (danger) drawWarning(ctx, game);
  drawLine(ctx, game, now, danger);
  drawItems(ctx, app, now);
  drawEffects(ctx, app);
  drawHeld(ctx, app, now);
  if (danger) drawTimer(ctx, game);
  drawHud(ctx, app);
}

// 시작 화면 뒤에서 천천히 떨어지는 떡과 빵
export function drawTitle(ctx, canvas, app, now) {
  const { view, themes, titleTheme } = app, w = canvas.width / view.dpr, h = canvas.height / view.dpr;
  drawScene(ctx, canvas, titleTheme, view, false);
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  const count = 12;
  for (let i = 0; i < count; i++) {
    const theme = i % 2 ? themes.bread : themes.tteok, stage = 1 + (i * 5) % 8, it = theme.items[stage - 1];
    const speed = 16 + (i * 7) % 13, y = (now / 1000 * speed + i * h * 0.41) % (h + 160) - 80;
    const x = ((i * 0.618) % 1) * w + Math.sin(now / 1700 + i * 2) * 12;
    ctx.globalAlpha = 0.8;
    drawItem(ctx, theme, stage, x, y, { angle: Math.sin(now / 1500 + i) * 0.35, scale: Math.min(0.62, 74 / it.w), mood: mood({ id: i, age: 9, over: 0 }, now / 1000) });
  }
  ctx.globalAlpha = 1;
}
