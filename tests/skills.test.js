import test from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../src/themes/index.js';
import { addItem, edges } from '../src/world.js';
import { createGame } from '../src/game.js';
import { SKILLS, gaugeNeed, gaugeReady, onMerge, openCard, openGauge, chooseSkill, pickSkillStage, targetSkill, cancelSkill, stepShake } from '../src/skills.js';
import { tick, blockAboveLine } from './helpers.mjs';

const g = () => createGame(themes.tteok, () => 0);
const withCard = id => { const a = g(); a.skills.card = id; return a; };
const fill = a => { for (let i = 0; i < 99; i++) onMerge(a); };
const stages = a => a.world.items.map(i => i.stage).sort((p, q) => p - q);

test('시작 카드는 5개 중 하나', () => assert.deepEqual([0, .2, .4, .6, .8].map(v => createGame(themes.tteok, () => v).skills.card), SKILLS.map(s => s.id)));
test('게이지 30→40→50→60→60, 넘치지 않음', () => {
  const a = g(), seen = [];
  for (let k = 0; k < 5; k++) {
    seen.push(gaugeNeed(a.skills)); fill(a); assert.equal(a.skills.gauge, seen[k]); assert.equal(gaugeReady(a.skills), true);
    openGauge(a); chooseSkill(a, 'pick'); pickSkillStage(a, 3); assert.equal(a.skills.gauge, 0);
  }
  assert.deepEqual(seen, [30, 40, 50, 60, 60]); assert.equal(a.current, 3); assert.equal(a.next, 3); assert.equal(a.skills.card, 'pick');
});
test('덜 찼으면 열리지 않는다', () => { const a = g(); onMerge(a); openGauge(a); assert.equal(a.phase, 'play'); });
test('저절로 합쳐지면 게이지가 1칸', () => { const a = g(); addItem(a.world, 1, 100, 837); addItem(a.world, 1, 134, 837); tick(a, 3); assert.equal(a.skills.gauge, 1); });
test('취소와 빈 곳 누르기는 줄지 않는다', () => {
  const a = withCard('remove'); addItem(a.world, 4, 270, 800);
  openCard(a); assert.equal(a.phase, 'target'); targetSkill(a, null); assert.equal(a.phase, 'target');
  cancelSkill(a); assert.equal(a.phase, 'play'); assert.equal(a.skills.card, 'remove'); assert.equal(a.world.items.length, 1);
});
test('게이지로 고르다 취소해도 그대로', () => {
  const a = g(); addItem(a.world, 4, 270, 800); fill(a); openGauge(a); assert.equal(a.phase, 'choose'); cancelSkill(a); assert.equal(a.phase, 'play');
  openGauge(a); chooseSkill(a, 'remove'); cancelSkill(a); assert.equal(a.phase, 'play'); assert.equal(a.skills.gauge, 30); assert.equal(a.skills.uses, 0);
});
test('게이지로 고른 스킬에 대상이 없으면 다시 고를 수 있다', () => {
  const a = g(); fill(a); openGauge(a); chooseSkill(a, 'clean'); assert.equal(a.phase, 'choose'); assert.equal(a.skills.gauge, 30); assert.ok(a.skills.notice);
});
test('쏙 빼기: 하나만 없애고 점수·게이지 그대로', () => {
  const a = withCard('remove'); const it = addItem(a.world, 4, 270, 800); addItem(a.world, 6, 120, 800);
  openCard(a); targetSkill(a, it); assert.deepEqual(stages(a), [6]);
  assert.equal(a.skills.card, null); assert.equal(a.score, 0); assert.equal(a.skills.gauge, 0); assert.equal(a.phase, 'play');
});
test('한 단계 업: 벽 옆에서도 그릇 안', () => {
  const a = withCard('grow'); const it = addItem(a.world, 7, 116, 807); openCard(a); targetSkill(a, it); tick(a, 60);
  const big = a.world.items[0]; assert.equal(big.stage, 8); assert.equal(a.topStage, 8); assert.equal(a.score, 0);
  assert.ok(big.body.bounds.min.x > 37 && big.body.bounds.max.y < 858);
});
test('한 단계 업: 8단계부터는 안 됨', () => {
  const a = withCard('grow'); const it = addItem(a.world, 8, 150, 790); openCard(a); assert.equal(a.phase, 'play'); assert.equal(a.skills.card, 'grow'); assert.ok(a.skills.notice);
  addItem(a.world, 3, 400, 830); openCard(a); targetSkill(a, it); assert.equal(a.phase, 'target'); assert.equal(a.skills.card, 'grow'); assert.equal(it.stage, 8);
});
test('꼬마 정리: 1~2단계만, 없으면 쓰지 않음', () => {
  const a = withCard('clean'); addItem(a.world, 5, 270, 800); openCard(a); assert.equal(a.skills.card, 'clean'); assert.ok(a.skills.notice);
  addItem(a.world, 1, 100, 800); addItem(a.world, 2, 400, 800); openCard(a); assert.deepEqual(stages(a), [5]); assert.equal(a.skills.card, null);
});
test('흔들흔들: 움직이지만 그릇 밖으로 안 나감', () => {
  const a = withCard('shake'); [3, 5, 1, 6, 4].forEach((s, i) => addItem(a.world, s, 100 + i * 80, 780)); tick(a, 120);
  const before = new Map(a.world.items.map(i => [i.id, i.body.position.x])); openCard(a); assert.equal(a.skills.card, null);
  for (let i = 0; i < 90; i++) { tick(a, 1); for (const { body: { bounds: b } } of a.world.items) assert.ok(b.min.x > 30 && b.max.x < 510 && b.min.y > 215); }
  assert.ok(a.world.items.some(it => Math.abs(it.body.position.x - (before.get(it.id) ?? 0)) > 5)); assert.equal(a.phase, 'play');
});
test('흔들흔들: 가득 찼을 때 흔들어도 그 때문에 끝나지 않고 밖으로 안 튄다', () => {
  const a = withCard('shake'); let n = 0;
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) addItem(a.world, [3, 4, 6][n++ % 3], 100 + col * 115, 790 - row * 85);
  a.skills.card = null; for (let i = 0; i < 120; i++) { a.phase = 'play'; for (const it of a.world.items) it.over = 0; tick(a, 1); }
  a.skills.card = 'shake'; openCard(a);
  for (let i = 0; i < 88; i++) { tick(a, 1); assert.equal(a.phase, 'play'); for (const it of a.world.items) { const b = edges(it); assert.ok(b.left > 37 && b.right < 503 && b.bottom < 858 && b.top > 0); } }
});
test('스킬을 쓰면 2초를 다시 센다, 끝난 뒤엔 못 씀', () => {
  const a = withCard('pick'); const it = blockAboveLine(a); it.touched = true; tick(a, 100); assert.ok(it.over > 1); openCard(a); pickSkillStage(a, 1); assert.equal(it.over, 0);
  a.skills.card = 'pick'; a.phase = 'over'; openCard(a); assert.equal(a.phase, 'over');
});
test('멈춘 동안에도 안내 글은 사라진다', () => {
  const a = withCard('clean'); openCard(a); assert.ok(a.skills.notice); a.phase = 'choose'; tick(a, 100); assert.equal(a.skills.notice, null);
});
test('흔들흔들: 정해진 시간 동안 딱 10번만 방향을 바꾼다', () => {
  const a = withCard('shake'); addItem(a.world, 3, 270, 800); tick(a, 30); openCard(a);
  const beats = new Set(); for (let i = 0; i < 120; i++) { tick(a, 1); if (a.skills.shakeBeat >= 0) beats.add(a.skills.shakeBeat); }
  assert.equal(beats.size, 10); assert.equal(a.skills.shakeLeft, 0);
});
test('흔들흔들: 선 가까이 있는지는 빠르기와 상관없이 진짜 모양으로 잰다', () => {
  const lifted = vy => {
    const a = withCard('shake'), item = addItem(a.world, 1, 270, 305); item.touched = true; Matter.Body.setVelocity(item.body, { x: 0, y: vy }); Matter.Body.setPosition(item.body, item.body.position);
    a.skills.shakeLeft = 1.5; stepShake(a, 1 / 60); return item.body.velocity.y < -2.9 && item.body.velocity.y !== vy;
  };
  assert.equal(lifted(0), true); assert.equal(lifted(-15), true);
});
