import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/themes/index.js';
import { addItem, edges } from '../src/world.js';
import { createGame, aim, drop, update, inDanger, dangerLeft, pause, resume, pickStage, mergeScore } from '../src/game.js';
import { tick, blockAboveLine } from './helpers.mjs';

const g = () => createGame(themes.tteok, () => 0);

test('확률 구간', () => assert.deepEqual([0, .299, .3, .6, .8, .92, .999].map(v => pickStage(() => v)), [1, 1, 2, 3, 4, 5, 5]));
test('처음 10개는 1~3단계', () => {
  for (let i = 0; i < 10; i++) assert.equal(pickStage(() => .999, i), 3);
  assert.equal(pickStage(() => .999, 10), 5);
});
test('한 판에서도 처음 10개만 쉽다', () => {
  const a = createGame(themes.tteok, () => .999), seen = [];
  for (let i = 0; i < 12; i++) { seen.push(a.current); drop(a); a.world.items.length = 0; Matter.Composite.clear(a.world.engine.world, true); tick(a, 31); }
  assert.deepEqual(seen, [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5]);
});
test('멈추고 잇기', () => {
  const a = g(); drop(a); pause(a); const y = a.world.items[0].body.position.y;
  tick(a, 60); assert.equal(a.world.items[0].body.position.y, y); assert.equal(drop(a), false);
  resume(a); tick(a, 5); assert.ok(a.world.items[0].body.position.y > y);
});
test('점수', () => assert.deepEqual([mergeScore(1, 1), mergeScore(1, 2), mergeScore(9, 1), mergeScore(10, 1), mergeScore(10, 9)], [3, 4, 55, 100, 300]));
const half5 = themes.tteok.items[4].w / 2;
test('폭만큼 안쪽으로 겨눈다', () => { const a = g(); a.current = 5; aim(a, -999); assert.equal(a.aimX, 40 + half5); aim(a, 9999); assert.equal(a.aimX, 500 - half5); });
test('다음 것이 넓어도 벽을 넘지 않는다', () => { const a = g(); aim(a, 0); a.next = 5; drop(a); assert.equal(a.current, 5); assert.equal(a.aimX, 40 + half5); });
test('0.5초에 하나', () => { const a = g(); assert.equal(drop(a), true); assert.equal(drop(a), false); tick(a, 31); assert.equal(drop(a), true); });
test('연속', () => {
  const a = g(), pair = x => { addItem(a.world, 1, x, 837); addItem(a.world, 1, x + 34, 837); };
  pair(100); tick(a, 3); assert.equal(a.score, 3); pair(350); tick(a, 3); assert.equal(a.score, 7); assert.equal(a.combo, 2);
  tick(a, 70); assert.equal(a.combo, 0);
});
test('가장 높이 만든 단계', () => { const a = g(); addItem(a.world, 5, 200, 834); addItem(a.world, 5, 338, 834); tick(a, 3); assert.equal(a.topStage, 6); });
test('선 위에 2초면 끝, 막 떨어뜨린 것은 제외', () => {
  const a = g(); const it = blockAboveLine(a);
  it.touched = false; tick(a, 1); assert.equal(inDanger(a), false); assert.equal(dangerLeft(a), 1);
  it.touched = true; tick(a, 90); assert.equal(inDanger(a), true); assert.ok(Math.abs(dangerLeft(a) - .25) < .03); assert.equal(a.phase, 'play');
  tick(a, 40); assert.equal(a.phase, 'over'); assert.equal(drop(a), false);
});
test('오래 비워도 0.1초까지만', () => { const a = g(); const it = blockAboveLine(a); it.touched = true; update(a, 600); assert.ok(it.over <= .12); assert.equal(a.phase, 'play'); });
test('고르는 동안 멈춘다', () => { const a = g(); drop(a); const y = a.world.items[0].body.position.y; a.phase = 'choose'; tick(a, 60); assert.equal(a.world.items[0].body.position.y, y); });
test('마구 떨어뜨려도 벽과 바닥을 눈에 띄게 파고들지 않는다', () => {
  let seed = 7, worst = 0; const rng = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const id of ['tteok', 'bread', 'tteok', 'bread']) {
    const a = createGame(themes[id], rng);
    for (let i = 0; i < 7200 && a.phase === 'play'; i++) {
      if (i % 40 === 0) { aim(a, rng() * 540); drop(a); }
      tick(a, 1);
      for (const item of a.world.items) { const e = edges(item); worst = Math.max(worst, 40 - e.left, e.right - 500, e.bottom - 855); }
    }
  }
  assert.ok(worst < 2.6, String(worst));
});
test('끝난 뒤에도 점수 글자는 사라진다', () => { const a = g(); a.effects.push({ x: 1, y: 1, points: 5, combo: 1, stage: 2, age: 0 }); a.phase = 'over'; tick(a, 60); assert.equal(a.effects.length, 0); });
