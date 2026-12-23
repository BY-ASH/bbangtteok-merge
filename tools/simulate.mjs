// 자동으로 여러 판을 해 보고 난이도를 재요.
// node --import ./tests/setup.mjs tools/simulate.mjs tteok 6 [씨앗] [good|normal|random] [스킬 0|1]
import { config } from '../src/config.js';

const [id = 'tteok', games = '6', seed = '1', player = 'normal', skills = '1'] = process.argv.slice(2);
if (process.env.SCALE) config.itemScale[id] = Number(process.env.SCALE); // 크기 배율을 바꿔 가며 재 볼 때
const { themes } = await import('../src/themes/index.js');
const { createGame, aim, drop, update } = await import('../src/game.js');
const { gaugeReady, openGauge, openCard, chooseSkill, cancelSkill, pickSkillStage, targetSkill } = await import('../src/skills.js');

// 사람처럼 조금씩 빗나가고, 가끔은 생각 없이 떨어뜨려요.
const { PACE, SLIP, CARELESS } = { good: { PACE: 1.5, SLIP: 10, CARELESS: 0 }, normal: { PACE: 1.5, SLIP: 25, CARELESS: 0.3 }, random: { PACE: 1.2, SLIP: 0, CARELESS: 1 } }[player];
let state = Number(seed) * 7919 + 17;
const rng = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 2 ** 32; };

// 세로줄 x에서 맨 위에 보이는 것과 그 높이
function surface(world, x, half) {
  let top = config.bowl.floor, item = null;
  for (const it of world.items) {
    const { min, max } = it.body.bounds;
    if (max.x < x - half || min.x > x + half) continue;
    if (min.y < top) { top = min.y; item = it; }
  }
  return { top, item };
}
function choose(game) {
  const me = game.theme.items[game.current - 1], half = me.w / 2;
  if (rng() < CARELESS) return config.bowl.left + half + rng() * (config.bowl.right - config.bowl.left - me.w);
  let best = 270, score = -Infinity;
  for (let x = config.bowl.left + half; x <= config.bowl.right - half; x += 14) {
    const direct = surface(game.world, x, 3), wide = surface(game.world, x, half);
    let s = wide.top / 100;
    if (direct.item?.stage === game.current) s += 6;
    else if (wide.item?.stage === game.current) s += 3;
    else if (direct.item && direct.item.stage === game.current + 1) s += 0.8;
    if (s > score) { score = s; best = x; }
  }
  return best + (rng() - 0.5) * 2 * SLIP;
}
function useSkill(game, source) {
  const items = game.world.items, small = items.filter(i => i.stage <= 2).length;
  const open = () => (source === 'card' ? openCard(game) : openGauge(game));
  open();
  if (source === 'gauge') chooseSkill(game, small >= 6 ? 'clean' : 'remove');
  if (game.phase === 'pickItem') pickSkillStage(game, 3);
  if (game.phase === 'target') {
    const grow = game.skills.active.id === 'grow';
    const top = [...items].filter(i => !grow || i.stage <= config.growMaxStage).sort((a, b) => a.body.bounds.min.y - b.body.bounds.min.y)[0];
    targetSkill(game, top);
  }
  if (game.phase !== 'play' && game.phase !== 'over') cancelSkill(game);
}
const rows = [];
for (let n = 0; n < Number(games); n++) {
  const game = createGame(themes[id], rng);
  let time = 0, wait = 1, drops = 0, merges = 0, used = 0;
  while (game.phase !== 'over' && time < 900) {
    update(game, config.step);
    time += config.step; wait -= config.step;
    merges += game.sounds.filter(s => s.name === 'merge').length;
    used += game.sounds.filter(s => s.name === 'skill').length;
    game.sounds.length = 0;
    const high = Math.min(...game.world.items.map(i => (i.touched ? i.body.bounds.min.y : 999)), 999);
    if (skills === '1' && high < config.bowl.line + 60) {
      if (game.skills.card) useSkill(game, 'card');
      else if (gaugeReady(game.skills)) useSkill(game, 'gauge');
    }
    if (wait <= 0) { aim(game, choose(game)); if (drop(game)) { drops++; wait = PACE; } }
  }
  rows.push({ time, score: game.score, drops, merges, top: game.topStage, used, gauges: game.skills.uses });
}
const mean = key => Math.round(rows.reduce((a, r) => a + r[key], 0) / rows.length * 10) / 10;
console.log(id, player, `스킬${skills} 크기${config.itemScale[id]}`, '판별(초)', rows.map(r => Math.round(r.time)).join(' '), '| 평균 시간', mean('time'), '점수', mean('score'), '합치기', mean('merges'), '게이지', mean('gauges'), '최고단계', rows.map(r => r.top).join(' '));
