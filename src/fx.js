// 보는 재미: 부스러기, 빨려 들기, 통통 튀기, 표정. 점수와 움직임에는 영향을 주지 않아요.
const MAX_BITS = 160, GHOST = 0.14, RING = 0.4;

export const createFx = (rng = Math.random) => ({ rng, bits: [], ghosts: [], rings: [], shake: 0 });

export function burst(fx, x, y, color, count, speed) {
  for (let i = 0; i < count && fx.bits.length < MAX_BITS; i++) {
    const a = fx.rng() * Math.PI * 2, v = speed * (0.35 + fx.rng() * 0.65);
    fx.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.4, r: 2.5 + fx.rng() * 4.5, spin: fx.rng() * 6, color, age: 0, life: 0.45 + fx.rng() * 0.4 });
  }
}

const PARTY = ['#ff8fb3', '#ffd84d', '#8fd3a0', '#8ec5ff', '#ffae6b'];
export function confetti(fx, x, y) {
  for (const color of PARTY) burst(fx, x, y, color, 12, 520);
}

// 새로 생긴 합치기·스킬 연출을 한 번씩만 보여 줘요.
export function watch(fx, game) {
  for (const e of game.effects) {
    if (e.shown) continue;
    e.shown = true;
    const size = game.theme.items[Math.min(e.stage, 10) - 1].w;
    burst(fx, e.x, e.y, game.theme.crumbs[Math.min(e.stage, 10) - 1], 7 + e.stage, 120 + size * 1.4);
    fx.rings.push({ x: e.x, y: e.y, size: size * 0.55, age: 0 });
    for (const p of e.from ?? []) fx.ghosts.push({ ...p, stage: e.stage - 1, to: e, age: 0 });
    if (e.points && e.stage >= 7) fx.shake = Math.min(1, fx.shake + (e.stage - 5) * 0.16);
  }
}

export function stepFx(fx, dt) {
  for (const b of fx.bits) {
    b.age += dt;
    b.vy += 1100 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }
  for (const g of [...fx.ghosts, ...fx.rings]) g.age += dt;
  fx.bits = fx.bits.filter(b => b.age < b.life);
  fx.ghosts = fx.ghosts.filter(g => g.age < GHOST);
  fx.rings = fx.rings.filter(r => r.age < RING);
  fx.shake = Math.max(0, fx.shake - dt * 2.5);
}
export const ghostLeft = g => 1 - g.age / GHOST;
export const ringPart = r => r.age / RING;

// [가로, 세로] 배율. 막 만들어지면 톡 부풀고, 바닥에 닿으면 살짝 눌려요.
export function bounce({ made, age, landed }) {
  if (made && age < 0.45) {
    const k = Math.exp(-age * 9) * Math.cos(age * 24) * 0.38;
    return [1 - k, 1 - k * 0.8];
  }
  const t = age - (landed ?? Infinity);
  if (!made && t >= 0 && t < 0.3) {
    const k = Math.sin(t / 0.3 * Math.PI) * 0.1 * (1 - t);
    return [1 + k, 1 - k];
  }
  return [1, 1];
}

export function mood({ id, made, age, over }, sec) {
  if (over > 0) return 'worry';
  if (made && age < 1) return 'happy';
  const every = 2.6 + id * 0.77 % 2.4;
  return (sec + id * 1.37) % every < 0.13 ? 'blink' : 'normal';
}
