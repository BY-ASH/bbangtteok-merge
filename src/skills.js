// 시작 카드 1장, 합칠 때마다 차는 게이지, 특수 스킬 5개. 화면은 몰라요.
import { config } from './config.js';
import { addItem, removeItem, itemPose, keepInside, edges } from './world.js';
import { aim } from './game.js';

const { Body } = globalThis.Matter;

export const SKILLS = [
  { id: 'pick', name: '골라 뽑기', desc: '1~5단계 중 고른 것이 연속으로 2개 나와요' },
  { id: 'remove', name: '쏙 빼기', desc: '쌓인 것 중 하나를 골라 없애요' },
  { id: 'grow', name: '한 단계 업', desc: `${config.growMaxStage}단계까지, 하나를 골라 키워요` },
  { id: 'shake', name: '흔들흔들', desc: '그릇을 흔들어 쌓인 것을 섞어요' },
  { id: 'clean', name: '꼬마 정리', desc: '쌓인 1~2단계를 모두 없애요' },
];

export const createSkills = rng => ({
  card: SKILLS[Math.floor(rng() * SKILLS.length)].id, gauge: 0, uses: 0, active: null, shakeLeft: 0, shakeBeat: -1, notice: null,
});

export const gaugeNeed = ({ uses }) => config.gauge[Math.min(uses, config.gauge.length - 1)];
export const gaugeReady = skills => skills.gauge >= gaugeNeed(skills);

export function onMerge({ skills }) {
  skills.gauge = Math.min(gaugeNeed(skills), skills.gauge + 1);
}

export function openCard(game) {
  if (game.phase === 'play' && game.skills.card) begin(game, 'card', game.skills.card);
}

export function openGauge(game) {
  if (game.phase === 'play' && gaugeReady(game.skills)) game.phase = 'choose';
}

export function chooseSkill(game, id) {
  if (game.phase === 'choose') begin(game, 'gauge', id);
}

export function cancelSkill(game) {
  if (!['choose', 'pickItem', 'target'].includes(game.phase)) return;
  game.skills.active = null;
  game.phase = 'play';
}

const notice = (game, text) => { game.skills.notice = { text, age: 0 }; };

function begin(game, source, id) {
  const { items } = game.world;
  if (id === 'remove' || id === 'shake') {
    if (!items.length) return notice(game, '아직 쌓인 것이 없어요');
  } else if (id === 'grow') {
    if (!items.some(i => i.stage <= config.growMaxStage)) return notice(game, '키울 수 있는 것이 없어요');
  } else if (id === 'clean' && !items.some(i => i.stage <= 2)) return notice(game, '치울 꼬마가 없어요');

  game.skills.active = { source, id };
  if (id === 'pick') game.phase = 'pickItem';
  else if (id === 'remove' || id === 'grow') game.phase = 'target';
  else if (id === 'clean') {
    for (const item of items.filter(i => i.stage <= 2)) vanish(game, item);
    finish(game);
  } else {
    game.skills.shakeLeft = config.shakeTime;
    game.skills.shakeBeat = -1;
    finish(game);
  }
}

// 효과가 실제로 일어났을 때만 카드나 게이지를 써요.
function finish(game) {
  const { skills } = game, { source, id } = skills.active;
  if (source === 'card') skills.card = null;
  else { skills.gauge = 0; skills.uses++; }
  skills.active = null;
  for (const item of game.world.items) item.over = 0;
  game.sounds.push({ name: 'skill', id });
  game.phase = 'play';
}

// 없애고, 그 자리에 보여 줄 연출을 남겨요.
function vanish(game, item, up = 0) {
  const pose = itemPose(item);
  removeItem(game.world, item);
  game.effects.push({ x: pose.x, y: pose.y, stage: item.stage + up, age: 0 });
  return pose;
}

export function pickSkillStage(game, stage) {
  if (game.phase !== 'pickItem' || !(stage >= 1 && stage <= config.dropWeights.length)) return;
  game.current = game.next = stage;
  aim(game, game.aimX);
  finish(game);
}

export function targetSkill(game, item) {
  if (game.phase !== 'target' || !item) return;
  const grow = game.skills.active.id === 'grow';
  if (grow && item.stage > config.growMaxStage) return notice(game, `${config.growMaxStage}단계까지만 키울 수 있어요`);
  const { x, y } = vanish(game, item, grow ? 1 : 0);
  if (grow) {
    const big = addItem(game.world, item.stage + 1, x, y);
    big.touched = big.made = true;
    keepInside(big);
    game.topStage = Math.max(game.topStage, big.stage);
  }
  finish(game);
}

export function ageNotice({ skills }, dt) {
  if (skills.notice && (skills.notice.age += dt) >= config.noticeTime) skills.notice = null;
}

// 좌우로 번갈아 밀고, 두 번에 한 번 살짝 띄워요. 선 가까이 있는 것은 띄우지 않아요.
export function stepShake(game, step) {
  const { skills } = game;
  if (skills.shakeLeft <= 0) return;
  const { beat, speed, lift } = config.shake;
  const now = Math.floor((config.shakeTime - skills.shakeLeft) / beat + 1e-6);
  skills.shakeLeft -= step;
  if (skills.shakeLeft < 1e-6) skills.shakeLeft = 0; // 계산 찌꺼기가 남으면 한 번 더 흔들려요
  if (now === skills.shakeBeat) return;
  skills.shakeBeat = now;
  const dir = now % 2 ? -1 : 1;
  for (const item of game.world.items) {
    const { body } = item;
    if (!item.touched) continue;
    const up = now % 2 === 0 && edges(item).top > config.bowl.line + 60 ? -lift * (0.6 + game.rng() * 0.8) : body.velocity.y;
    Body.setVelocity(body, { x: dir * speed * (0.6 + game.rng() * 0.8), y: up });
  }
}
