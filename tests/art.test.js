import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { themes } from '../src/themes/index.js';
import { createWorld, addItem } from '../src/world.js';

for (const theme of Object.values(themes)) {
  test(theme.id + ': 그림 파일이 있고 가볍다', () => {
    const file = readFileSync(new URL('../' + theme.art, import.meta.url));
    assert.equal(file.toString('latin1', 8, 12), 'WEBP'); assert.ok(file.length < 300_000);
  });
  test(theme.id + ': 부딪힘 선이 그림 크기와 맞고 자리가 겹치지 않는다', () => {
    theme.items.forEach((it, i) => {
      const xs = it.hull.map(p => p[0]), ys = it.hull.map(p => p[1]);
      assert.ok(Math.abs(Math.max(...xs) - Math.min(...xs) - it.w) < 1.5, it.name + ' 가로');
      assert.ok(Math.abs(Math.max(...ys) - Math.min(...ys) - it.h) < 1.5, it.name + ' 세로');
      const [x, y, w, h] = it.rect;
      theme.items.slice(i + 1).forEach(({ name, rect: [p, q, r, s] }) => assert.ok(x + w <= p || p + r <= x || y + h <= q || q + s <= y, it.name + '·' + name));
    });
  });
}
test('다음 단계는 언제나 이전보다 눈에 띄게 크다', () => {
  for (const theme of Object.values(themes)) {
    const sizes = theme.items.map((_, i) => addItem(createWorld(theme), i + 1, 270, 400).body.area);
    sizes.slice(1).forEach((s, i) => assert.ok(s > sizes[i] * 1.03, `${theme.items[i].name} ${Math.round(sizes[i])} → ${theme.items[i + 1].name} ${Math.round(s)}`));
  }
  const [croissant, baguette, bun, donut] = [4, 5, 6, 7].map(n => addItem(createWorld(themes.bread), n, 270, 400).body.area);
  assert.ok(baguette > croissant * 1.12 && bun > baguette * 1.12 && donut > bun * 1.12);
});
