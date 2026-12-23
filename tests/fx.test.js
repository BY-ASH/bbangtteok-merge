import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/themes/index.js';
import { addItem } from '../src/world.js';
import { createGame } from '../src/game.js';
import { openCard } from '../src/skills.js';
import { createFx, watch, stepFx, bounce, mood } from '../src/fx.js';
import { tick } from './helpers.mjs';

const pairGame = () => { const a = createGame(themes.tteok, () => 0.5); addItem(a.world, 3, 200, 820); addItem(a.world, 3, 290, 820); return a; };

test('합쳐지면 부스러기와 빨려 드는 그림이 한 번만 생긴다', () => {
  const a = pairGame(), fx = createFx(() => 0.5); tick(a, 5); watch(fx, a);
  const n = fx.bits.length; assert.ok(n > 5); assert.equal(fx.ghosts.length, 2); watch(fx, a); assert.equal(fx.bits.length, n);
  for (let i = 0; i < 180; i++) stepFx(fx, 1 / 60); assert.equal(fx.bits.length + fx.ghosts.length + fx.rings.length, 0); assert.equal(fx.shake, 0);
});
test('아무리 많아도 부스러기는 정해진 수까지', () => {
  const a = pairGame(), fx = createFx(); for (let i = 0; i < 80; i++) a.effects.push({ x: 200, y: 500, stage: 9, age: 0 }); watch(fx, a); assert.ok(fx.bits.length <= 160);
});
test('스킬로 없앤 자리에도 연출이 있고 점수 글자는 없다', () => {
  const a = pairGame(); a.skills.card = 'clean'; addItem(a.world, 1, 400, 800); openCard(a);
  assert.equal(a.effects.length, 1); assert.equal(a.effects[0].points, undefined); const fx = createFx(); watch(fx, a); assert.ok(fx.bits.length > 0);
});
test('막 만든 것은 통통 튀고 곧 제 크기로', () => {
  const a = pairGame(); tick(a, 4); const [it] = a.world.items; assert.equal(it.stage, 4); assert.equal(it.made, true);
  assert.notDeepEqual(bounce(it), [1, 1]); tick(a, 90); assert.deepEqual(bounce(it), [1, 1]);
  for (let i = 0; i < 90; i++) { it.age = i / 60; for (const s of bounce(it)) assert.ok(s > 0.5 && s < 1.3); }
});
test('표정: 만들면 웃고, 선을 넘으면 놀라고, 가끔 깜빡인다', () => {
  const it = { id: 3, made: true, age: 0.2, over: 0 }; assert.equal(mood(it, 0), 'happy'); it.over = 0.1; assert.equal(mood(it, 0), 'worry');
  it.over = 0; it.age = 9; const seen = new Set(Array.from({ length: 600 }, (_, i) => mood(it, i / 60))); assert.deepEqual([...seen].sort(), ['blink', 'normal']);
});
