// 떨어뜨리기, 점수, 연속, 끝나는 규칙. 화면은 몰라요.
import { config } from './config.js';
import { createWorld, addItem, stepWorld, edges } from './world.js';
import { createSkills, onMerge, stepShake, ageNotice } from './skills.js';

export function pickStage(rng, dealt = Infinity) {
  const weights = config.dropWeights.slice(0, dealt < config.easyDrops ? config.easyMaxStage : undefined);
  let left = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) {
    left -= weights[i];
    if (left < 0) return i + 1;
  }
  return weights.length;
}

export function mergeScore(stage, combo) {
  const made = stage + 1, base = stage === 10 ? config.finalBonus : made * (made + 1) / 2;
  return Math.floor(base * Math.min(config.comboMax, 1 + config.comboStep * (combo - 1)));
}

export function createGame(theme, rng = Math.random) {
  const game = {
    theme, rng, world: createWorld(theme), aimX: config.view.w / 2, cooldown: 0, score: 0, combo: 0, comboLeft: 0,
    topStage: 0, dealt: 0, phase: 'play', effects: [], sounds: [], acc: 0,
  };
  game.current = deal(game);
  game.next = deal(game);
  game.skills = createSkills(rng);
  return game;
}

const deal = game => pickStage(game.rng, game.dealt++);

export function aim(game, x) {
  const half = game.theme.items[game.current - 1].w / 2, { left, right } = config.bowl;
  game.aimX = Math.max(left + half, Math.min(right - half, x));
}

export function drop(game) {
  if (game.phase !== 'play' || game.cooldown > 0) return false;
  aim(game, game.aimX);
  addItem(game.world, game.current, game.aimX, config.dropY);
  game.current = game.next;
  game.next = deal(game);
  game.cooldown = config.cooldown;
  game.sounds.push({ name: 'drop' });
  aim(game, game.aimX);
  return true;
}

export const pause = game => { if (game.phase === 'play') game.phase = 'pause'; };
export const resume = game => { if (game.phase === 'pause') game.phase = 'play'; };

const longestOver = game => Math.max(0, ...game.world.items.map(i => i.over));
export const inDanger = game => longestOver(game) > 0;
export const dangerLeft = game => Math.max(0, 1 - longestOver(game) / config.overTime);

export function update(game, dt) {
  ageNotice(game, Math.min(dt, config.maxDt));
  if (game.phase === 'over') ageEffects(game, dt);
  if (game.phase !== 'play') return;
  game.acc += Math.min(dt, config.maxDt);
  while (game.acc >= config.step - 1e-9 && game.phase === 'play') {
    game.acc -= config.step;
    stepGame(game, config.step);
  }
}

function ageEffects(game, dt) {
  for (const e of game.effects) e.age += dt;
  game.effects = game.effects.filter(e => e.age < config.effectTime);
}

function stepGame(game, step) {
  game.cooldown = Math.max(0, game.cooldown - step);
  game.comboLeft = Math.max(0, game.comboLeft - step);
  if (game.comboLeft === 0) game.combo = 0;
  ageEffects(game, step);

  const shaking = game.skills.shakeLeft > 0;
  stepShake(game, step);

  for (const { stage, x, y, from } of stepWorld(game.world)) {
    game.combo++;
    game.comboLeft = config.comboTime;
    const points = mergeScore(stage, game.combo);
    game.score += points;
    onMerge(game);
    game.topStage = Math.max(game.topStage, Math.min(10, stage + 1));
    game.effects.push({ x, y, points, combo: game.combo, stage: stage + 1, from, age: 0 });
    game.sounds.push({ name: 'merge', stage });
    if (game.combo > 1) game.sounds.push({ name: 'combo' });
  }

  for (const item of game.world.items) {
    item.over = !shaking && item.touched && edges(item).top < config.bowl.line ? item.over + step : 0;
    if (item.over >= config.overTime) game.phase = 'over';
  }
  if (game.phase === 'over') game.sounds.push({ name: 'over' });
}
