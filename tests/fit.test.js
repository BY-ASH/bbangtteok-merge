import test from 'node:test';
import assert from 'node:assert/strict';
import { fitView } from '../src/fit.js';

test('휴대폰을 꽉 채운다', () => {
  for (const [w, h] of [[360, 640], [375, 812], [412, 915]]) {
    const f = fitView(w, h, 0, 0); assert.ok(Math.abs(f.scale * 540 - w) < 1); assert.ok(Math.abs(f.scale * f.viewH - h) < 1);
    assert.ok(f.barDy >= f.bowlDy && f.bowlDy >= 0);
  }
});
test('카메라 구멍과 아래 막대를 피한다', () => {
  const f = fitView(375, 812, 47, 34); assert.ok(f.topY * f.scale >= 47 - 1e-6); assert.ok(f.bowlDy >= f.topY); assert.ok((f.barDy + 954) * f.scale <= 812 - 34 + 1);
});
test('넓은 화면은 가운데', () => { const f = fitView(1280, 800, 0, 0); assert.ok(f.offsetX > 300); assert.ok(f.scale * 960 <= 801); });
