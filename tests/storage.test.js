import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/themes/index.js';
import { addItem, itemPose } from '../src/world.js';
import { createGame, drop } from '../src/game.js';
import { loadBest, saveBest, loadTop, saveTop, loadMuted, saveMuted, loadSeen, saveSeen, loadGame, saveGame } from '../src/storage.js';
import { tick } from './helpers.mjs';

const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const broken = { getItem() { throw Error(); }, setItem() { throw Error(); }, removeItem() { throw Error(); } };

test('깨진 값·막힌 저장소', () => {
  for (const v of [null, 'abc', '-5', 'Infinity', '1.5']) assert.equal(loadBest({ getItem: () => v }, 'tteok'), 0);
  for (const s of [broken, null]) {
    assert.equal(loadBest(s, 'tteok'), 0); assert.equal(saveBest(s, 'tteok', 50), 50); assert.equal(loadMuted(s), false); assert.equal(loadSeen(s), false);
    saveMuted(s, true); saveSeen(s); saveGame(s, createGame(themes.tteok)); assert.equal(loadGame(s, themes), null);
  }
  assert.equal(loadTop({ getItem: () => '99' }, 'tteok'), 0);
});
test('떡과 빵 기록은 따로, 높을 때만', () => {
  const m = memory();
  assert.equal(saveBest(m, 'tteok', 80), 80); assert.equal(saveBest(m, 'tteok', 30), 80); assert.equal(loadBest(m, 'bread'), 0);
  assert.equal(saveTop(m, 'bread', 6), 6); assert.equal(saveTop(m, 'bread', 4), 6); assert.equal(loadTop(m, 'tteok'), 0);
  saveMuted(m, true); assert.equal(loadMuted(m), true); saveMuted(m, false); assert.equal(loadMuted(m), false);
  saveSeen(m); assert.equal(loadSeen(m), true);
});
test('하던 판을 그대로 이어 한다, 멈춘 채로 시작', () => {
  const m = memory(), a = createGame(themes.bread, () => 0.3);
  for (const [s, x] of [[7, 120], [5, 380], [3, 250]]) addItem(a.world, s, x, 760);
  tick(a, 240); a.score = 777; a.topStage = 7; a.skills.card = null; a.skills.gauge = 12; a.skills.uses = 2; drop(a); tick(a, 5);
  saveGame(m, a);
  const b = loadGame(m, themes);
  assert.equal(b.phase, 'pause'); assert.equal(b.theme, themes.bread);
  for (const k of ['score', 'topStage', 'current', 'next', 'dealt']) assert.equal(b[k], a[k], k);
  for (const k of ['card', 'gauge', 'uses']) assert.equal(b.skills[k], a.skills[k], k);
  assert.deepEqual(b.world.items.map(i => i.stage), a.world.items.map(i => i.stage));
  a.world.items.forEach((item, i) => { const p = itemPose(item), q = itemPose(b.world.items[i]); assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 0.1 && Math.abs(p.angle - q.angle) < 0.001); });
  b.phase = 'play'; tick(b, 120); assert.equal(b.phase, 'play');
  for (const { body: { bounds: r } } of b.world.items) assert.ok(r.min.x > 37 && r.max.x < 503 && r.max.y < 858);
});
test('끝난 판이나 시작 전인 판은 남기지 않는다', () => {
  const m = memory(), a = createGame(themes.tteok); addItem(a.world, 3, 200, 800); saveGame(m, a); assert.ok(loadGame(m, themes));
  a.phase = 'over'; saveGame(m, a); assert.equal(loadGame(m, themes), null);
  saveGame(m, createGame(themes.tteok)); assert.equal(loadGame(m, themes), null);
});
test('깨진 판은 새 판으로', () => {
  const m = memory(), a = createGame(themes.tteok); addItem(a.world, 3, 200, 800); saveGame(m, a);
  const good = JSON.parse(m.getItem('bbangtteok.game'));
  const bad = [{ theme: 'x' }, { theme: 'constructor' }, { score: -1 }, { score: null }, { current: 6 }, { next: 0 }, { items: [[11, 1, 1, 0]] }, { items: [[3, null, 5, 0]] }, { items: [[3, 9999, 500, 0]] }, { items: 'a' }, { card: 'zzz' }, { gauge: -3 }, { uses: 1.5 }, { v: 0 }];
  for (const b of bad) assert.equal(loadGame({ getItem: () => JSON.stringify({ ...good, ...b }) }, themes), null, JSON.stringify(b));
  for (const s of ['', '{', 'null', '[]', '5']) assert.equal(loadGame({ getItem: () => s }, themes), null);
});
test('벽을 살짝 파고든 순간에 저장돼도 판을 잃지 않는다', () => {
  const m = memory(), a = createGame(themes.tteok); addItem(a.world, 2, 528, 877); saveGame(m, a); const b = loadGame(m, themes); assert.ok(b);
  const r = b.world.items[0].body.bounds; assert.ok(r.max.x < 501 && r.max.y < 856);
});
test('껐다 켜도 넘칠 때까지 남은 시간이 처음으로 돌아가지 않는다', () => {
  const m = memory(), a = createGame(themes.tteok); addItem(a.world, 3, 200, 800).over = 1.2; saveGame(m, a); assert.equal(loadGame(m, themes).world.items[0].over, 1.2);
  a.world.items[0].over = 1.95; saveGame(m, a); assert.equal(loadGame(m, themes).world.items[0].over, 1.5); // 다시 켠 뒤 손쓸 틈은 줘요
});
