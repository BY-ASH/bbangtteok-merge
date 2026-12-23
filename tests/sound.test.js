import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createSound, mergeRate, FILES } from '../src/sound.js';

function fake() {
  const played = [];
  return { played, state: 'suspended', currentTime: 0, destination: {}, resumed: 0, slept: 0,
    resume() { this.resumed++; this.state = 'running'; return Promise.resolve(); }, suspend() { this.slept++; this.state = 'suspended'; return Promise.resolve(); },
    createGain: () => ({ gain: { value: 1 }, connect() {} }), decodeAudioData: async b => b,
    createBufferSource() { const s = { playbackRate: { value: 1 }, connect() {}, start() { played.push([s.buffer, s.playbackRate.value]); } }; return s; } };
}
const ready = async (muted = false) => { const c = fake(), s = createSound(c, muted); await s.load(async n => n); s.wake(); return [c, s]; };

test('소리 장치가 없어도 괜찮다', async () => {
  const s = createSound(null); await s.load(async () => { throw Error(); }); s.wake(); s.play([{ name: 'merge', stage: 3 }]); s.setMuted(true); s.sleep();
  assert.equal(mergeRate(1), 1); assert.equal(mergeRate(13), 2);
});
test('파일을 못 받아도 게임은 계속된다', async () => { const c = fake(), s = createSound(c); await s.load(async n => { if (n === 'merge') throw Error(); return n; }); s.wake(); s.play([{ name: 'merge', stage: 1 }, { name: 'drop' }]); assert.deepEqual(c.played, [['drop', 1]]); });
test('첫 누름 전에는 소리를 쌓지 않는다', async () => { const c = fake(), s = createSound(c); await s.load(async n => n); s.play([{ name: 'drop' }]); assert.equal(c.played.length, 0); });
test('단계가 높을수록 음이 높고, 스킬도 소리가 난다', async () => {
  const [c, s] = await ready(); s.play([{ name: 'merge', stage: 5 }]); c.currentTime = 1; s.play([{ name: 'skill', id: 'grow' }]);
  assert.equal(c.played[0][1], mergeRate(5)); assert.equal(c.played.length, 2);
  for (const name of ['tap', 'ready', 'fanfare']) { c.currentTime += 1; s.play([{ name }]); } assert.equal(c.played.length, 5);
});
test('같은 소리가 한꺼번에 겹치지 않는다', async () => {
  const [c, s] = await ready(); s.play(Array.from({ length: 6 }, () => ({ name: 'merge', stage: 2 }))); assert.equal(c.played.length, 1);
  c.currentTime = 0.2; s.play([{ name: 'merge', stage: 2 }]); assert.equal(c.played.length, 2);
});
test('끄면 안 나고 켜면 난다, 다른 앱으로 가면 쉰다', async () => {
  const [c, s] = await ready(true); s.play([{ name: 'drop' }]); assert.equal(c.played.length, 0);
  s.setMuted(false); s.play([{ name: 'drop' }]); assert.equal(c.played.length, 1); s.sleep(); assert.equal(c.slept, 1);
});
test('소리 파일이 모두 있다', () => { for (const n of FILES) assert.ok(existsSync(new URL(`../assets/sounds/${n}.wav`, import.meta.url)), n); });
