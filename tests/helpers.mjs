import { stepWorld, addItem } from '../src/world.js';
import { update } from '../src/game.js';

export function run(world, sec) {
  const merged = [];
  for (let i = 0; i < Math.round(sec * 60); i++) merged.push(...stepWorld(world));
  return merged;
}
export function tick(game, n) {
  for (let i = 0; i < n; i++) update(game, 1 / 60);
}
export function polygonArea(points) {
  let a = 0;
  points.forEach(([x, y], i) => { const [p, q] = points[(i + 1) % points.length]; a += x * q - p * y; });
  return Math.abs(a / 2);
}
// 선 위에 걸린 채 움직이지 않는 8단계 하나
export function blockAboveLine(game) {
  const item = addItem(game.world, 8, 270, 200);
  Matter.Body.setStatic(item.body, true);
  return item;
}
