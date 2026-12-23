import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/themes/index.js';
import { createWorld, addItem, stepWorld, itemPose, itemAt } from '../src/world.js';
import { run, polygonArea } from './helpers.mjs';

for (const theme of [themes.tteok, themes.bread]) {
  test(theme.id + ': 10단계 크기와 볼록한 모양', () => {
    assert.equal(theme.items.length, 10);
    let last = 0;
    for (const it of theme.items) {
      assert.ok(it.hull.length <= 24 && Matter.Vertices.isConvex(it.hull.map(([x, y]) => ({ x, y }))), it.name);
      const a = polygonArea(it.hull); assert.ok(a > last, it.name); last = a;
    }
  });
  test(theme.id + ': 어느 단계든 바닥에 멈추고 그림과 몸이 맞는다', () => {
    theme.items.forEach((it, i) => {
      const w = createWorld(theme), item = addItem(w, i + 1, 270, 500); run(w, 5); // 큰 타원은 4초쯤 흔들거려요
      const b = item.body.bounds; assert.ok(Math.abs(b.max.y - 855) < 2, it.name);
      assert.ok(item.body.speed < 0.1, it.name); assert.equal(item.touched, true);
      const p = itemPose(item);
      if (Math.abs(p.angle) < 0.02) assert.ok(Math.abs(p.y - (855 - it.h / 2)) < 3, it.name);
    });
  });
  test(theme.id + ': 섞어 쌓아도 그릇 안', () => {
    const w = createWorld(theme);
    [5, 3, 8, 1, 4, 6, 2, 7, 5, 3].forEach((s, i) => { addItem(w, s, 150 + (i % 3) * 110, 150); run(w, 0.7); });
    run(w, 2);
    for (const { body: { bounds: b } } of w.items) assert.ok(b.min.x > 37 && b.max.x < 503 && b.max.y < 858);
  });
}
test('타원은 부딪힘 선도 좌우·위아래가 같다', () => {
  for (const it of themes.tteok.items.filter((_, i) => [0, 1, 2, 5, 7].includes(i))) {
    const has = (x, y) => it.hull.some(p => Math.hypot(p[0] - x, p[1] - y) < 0.01);
    assert.ok(it.hull.every(([x, y]) => has(-x, -y) && has(-x, y)), it.name);
  }
});
test('같은 것 둘은 다음 단계 하나', () => {
  const w = createWorld(themes.tteok); addItem(w, 1, 250, 830); addItem(w, 1, 284, 830);
  assert.deepEqual(run(w, 0.5).map(m => m.stage), [1]); assert.deepEqual(w.items.map(i => i.stage), [2]);
});
test('셋이 닿으면 둘만', () => {
  const w = createWorld(themes.tteok); for (const x of [236, 270, 304]) addItem(w, 1, x, 837);
  assert.equal(stepWorld(w).length, 1); assert.deepEqual(w.items.map(i => i.stage).sort(), [1, 2]);
});
test('10단계 둘은 함께 사라진다', () => {
  const w = createWorld(themes.tteok); addItem(w, 10, 156, 760); addItem(w, 10, 380, 760);
  assert.equal(run(w, 1)[0].stage, 10); assert.equal(w.items.length, 0);
});
test('벽 옆에서 합쳐져도 그릇 안', () => {
  const w = createWorld(themes.bread); addItem(w, 9, 130, 780); addItem(w, 9, 130, 650);
  const m = run(w, 1); assert.equal(m[0]?.stage, 9);
  const b = w.items[0].body.bounds; assert.ok(b.min.x > 37 && b.max.y < 858);
});
test('누른 자리의 것을 찾는다', () => {
  const w = createWorld(themes.bread), a = addItem(w, 7, 270, 700);
  assert.equal(itemAt(w, 270, 700), a); assert.equal(itemAt(w, 100, 300), null);
  const tiny = addItem(w, 1, 100, 500); assert.equal(itemAt(w, 100, 526), tiny); assert.equal(itemAt(w, 100, 540), null);
});
