// 휴대폰 안에 저장하기. 막혀 있거나 값이 깨져도 게임은 그대로 돼요.
import { config } from './config.js';
import { addItem, itemPose, keepInside } from './world.js';
import { createGame, aim } from './game.js';
import { SKILLS, gaugeNeed } from './skills.js';

const KEY = 'bbangtteok.', GAME = 'game', FORMAT = 1;

function read(store, key) { try { return store.getItem(KEY + key); } catch { return null; } }
function write(store, key, value) { try { store.setItem(KEY + key, value); } catch { /* 저장 못 해도 계속해요 */ } }

const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
function readNumber(store, key, max) {
  const v = Number(read(store, key) ?? 0);
  return whole(v, 0, max) ? v : 0;
}
function keepHigher(store, key, value, max) {
  const old = readNumber(store, key, max);
  if (value > old) write(store, key, value);
  return Math.max(old, value);
}

export const loadBest = (store, id) => readNumber(store, 'best.' + id, Number.MAX_SAFE_INTEGER);
export const saveBest = (store, id, score) => keepHigher(store, 'best.' + id, score, Number.MAX_SAFE_INTEGER);
export const loadTop = (store, id) => readNumber(store, 'top.' + id, 10);
export const saveTop = (store, id, stage) => keepHigher(store, 'top.' + id, stage, 10);
export const loadMuted = store => read(store, 'muted') === '1';
export const saveMuted = (store, muted) => write(store, 'muted', muted ? 1 : 0);
export const loadSeen = store => read(store, 'seen') === '1';
export const saveSeen = store => write(store, 'seen', 1);

export function clearGame(store) { try { store.removeItem(KEY + GAME); } catch { /* 괜찮아요 */ } }

// 하던 판. 휴대폰이 창을 닫아도 이어 할 수 있게 해요.
export function saveGame(store, game) {
  if (game.phase === 'over' || !game.world.items.length) { clearGame(store); return; }
  const { theme, score, topStage, current, next, dealt, skills: { card, gauge, uses } } = game;
  const items = game.world.items.map(item => {
    const { x, y, angle } = itemPose(item);
    return [item.stage, x, y, angle, item.touched ? 1 : 0, item.over];
  });
  write(store, GAME, JSON.stringify({ v: FORMAT, theme: theme.id, score, topStage, current, next, dealt, card, gauge, uses, items }));
}

// 벽을 잠깐 파고든 것은 불러올 때 안으로 옮기니까 넉넉하게 봐줘요.
const FAR = 120, GRACE = 0.5; // GRACE: 다시 켰을 때 적어도 이만큼(초)은 손쓸 틈을 줘요
const goodItem = i => Array.isArray(i) && whole(i[0], 1, 10) && i.slice(1, 4).every(Number.isFinite)
  && i[1] > config.bowl.left - FAR && i[1] < config.bowl.right + FAR && i[2] > -200 && i[2] < config.bowl.floor + FAR;

export function loadGame(store, themes) {
  let d;
  try { d = JSON.parse(read(store, GAME)); } catch { return null; }
  const drops = config.dropWeights.length;
  const good = d && d.v === FORMAT && Object.hasOwn(themes, d.theme) && whole(d.score, 0, Number.MAX_SAFE_INTEGER) && whole(d.topStage, 0, 10)
    && whole(d.current, 1, drops) && whole(d.next, 1, drops) && whole(d.dealt, 0, Number.MAX_SAFE_INTEGER)
    && (d.card === null || SKILLS.some(s => s.id === d.card)) && whole(d.uses, 0, 1e6) && whole(d.gauge, 0, gaugeNeed(d))
    && Array.isArray(d.items) && d.items.length > 0 && d.items.length < 300 && d.items.every(goodItem);
  if (!good) return null;
  const game = createGame(themes[d.theme]);
  for (const key of ['score', 'topStage', 'current', 'next', 'dealt']) game[key] = d[key];
  Object.assign(game.skills, { card: d.card, gauge: d.gauge, uses: d.uses });
  for (const [stage, x, y, angle, touched, over] of d.items) {
    const item = addItem(game.world, stage, x, y, angle);
    item.touched = touched === 1;
    item.over = Number.isFinite(over) ? Math.max(0, Math.min(over, config.overTime - GRACE)) : 0;
    keepInside(item);
  }
  aim(game, game.aimX);
  game.phase = 'pause';
  return game;
}
