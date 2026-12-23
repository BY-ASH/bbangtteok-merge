import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/themes/index.js';
import { addItem } from '../src/world.js';
import { createGame } from '../src/game.js';
import { createInput } from '../src/input.js';
import { openCard } from '../src/skills.js';
import { tick } from './helpers.mjs';

const setup = () => { const app = { game: createGame(themes.tteok, () => 0), again: 0, restart() { app.again++; } }; return [app, createInput(app)]; };
const count = app => app.game.world.items.length;

test('누르고 옮기고 떼면 떨어진다, 취소면 안 떨어진다', () => {
  const [app, input] = setup();
  input.down(1, 100, 400); input.move(1, 300, 400); assert.equal(app.game.aimX, 300); input.up(1, 300, 400); assert.equal(count(app), 1);
  tick(app.game, 31); input.down(1, 100, 400); input.cancel(1); input.up(1, 100, 400); assert.equal(count(app), 1);
});
test('두 번째 손가락은 무시한다', () => {
  const [app, input] = setup();
  input.down(1, 200, 400); input.down(2, 420, 400); input.move(2, 420, 400); assert.equal(app.game.aimX, 200);
  input.up(2, 420, 400); input.cancel(2); assert.equal(count(app), 0);
  input.up(1, 210, 400); assert.equal(count(app), 1); assert.ok(Math.abs(app.game.world.items[0].body.position.x - 210) < 1);
});
test('마우스는 누르지 않아도 따라온다', () => { const [app, input] = setup(); input.move(1, 333, 400); assert.equal(app.game.aimX, 333); });
test('끝나는 순간 손을 떼도 다시 시작하지 않는다, 끝나고 바로 누른 것도', () => {
  const [app, input] = setup();
  input.down(1, 270, 520); app.game.phase = 'over'; input.up(1, 270, 520, 5000); assert.equal(app.again, 0); assert.equal(count(app), 0);
  app.overAt = 5000; input.down(1, 270, 520); input.up(1, 270, 520, 5300); assert.equal(app.again, 0);
  input.down(1, 270, 520); input.up(1, 270, 520, 5700); assert.equal(app.again, 1);
});
test('이어 하려고 누른 것은 떨어뜨리지 않는다', () => {
  const [app, input] = setup(); app.game.phase = 'pause'; input.down(1, 200, 400); assert.equal(app.game.phase, 'play'); input.up(1, 200, 400); assert.equal(count(app), 0);
});
test('고르는 중에는 누른 것이 골라지고, 떨어지지 않는다', () => {
  const [app, input] = setup(); addItem(app.game.world, 4, 270, 800); addItem(app.game.world, 6, 120, 800);
  app.game.skills.card = 'remove'; openCard(app.game); input.down(1, 270, 800); input.up(1, 270, 800);
  assert.deepEqual(app.game.world.items.map(i => i.stage), [6]); assert.equal(app.game.phase, 'play');
});
test('고르기 시작하기 전에 누른 손가락은 아무것도 고르지 않는다', () => {
  const [app, input] = setup(); addItem(app.game.world, 4, 270, 800);
  input.down(1, 270, 800); app.game.skills.card = 'remove'; openCard(app.game); input.up(1, 270, 800); assert.equal(count(app), 1); assert.equal(app.game.phase, 'target');
});
