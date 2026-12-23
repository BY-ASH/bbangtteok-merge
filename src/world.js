// Matter.js를 감싼 곳. 그릇, 떡·빵 만들기, 한 걸음 진행, 합치기를 맡아요. 화면은 몰라요.
import { config } from './config.js';

const { Engine, Bodies, Body, Composite, Vertices } = globalThis.Matter;
const LAST = 10, SLACK = 2.5; // SLACK: 쉬고 있는 것은 원래 이만큼 살짝 겹쳐 있어요

export function createWorld(theme) {
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8 });
  engine.gravity.y = config.gravity;
  const { left, right, floor } = config.bowl, wall = { isStatic: true, friction: config.body.friction };
  Composite.add(engine.world, [
    Bodies.rectangle((left + right) / 2, floor + 100, right - left + 400, 200, wall),
    Bodies.rectangle(left - 100, floor - 1000, 200, 2200, wall),
    Bodies.rectangle(right + 100, floor - 1000, 200, 2200, wall),
  ]);
  return { theme, engine, items: [], nextId: 1 };
}

// (x, y)는 그림의 가운데. Matter의 위치는 무게중심이라 둘의 차이(center)를 기억해 둬요.
export function addItem(world, stage, x, y, angle = 0) {
  const points = world.theme.items[stage - 1].hull.map(([px, py]) => ({ x: px, y: py }));
  const center = Vertices.centre(points), c = Math.cos(angle), s = Math.sin(angle);
  const body = Bodies.fromVertices(x + center.x * c - center.y * s, y + center.x * s + center.y * c, [points], { ...config.body });
  if (angle) Body.setAngle(body, angle);
  const item = { id: world.nextId++, stage, body, center, touched: false, over: 0, age: 0, landed: null, made: false }; // age·landed·made는 그림에만 써요
  body.plugin.item = item;
  world.items.push(item);
  Composite.add(world.engine.world, body);
  return item;
}

export function removeItem(world, item) {
  world.items = world.items.filter(i => i !== item);
  Composite.remove(world.engine.world, item.body);
}

export function itemPose({ body, center }) {
  const c = Math.cos(body.angle), s = Math.sin(body.angle);
  return { x: body.position.x - center.x * c + center.y * s, y: body.position.y - center.x * s - center.y * c, angle: body.angle };
}

// 실제 테두리. body.bounds에는 움직이는 빠르기만큼 여유가 붙어 있어서 쓰지 않아요.
export function edges({ body }) {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const { x, y } of body.vertices) {
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  return { left, right, top, bottom };
}

// 벽이나 바닥 밖으로 slack보다 더 나갔으면 안으로 옮겨요.
export function keepInside(item, slack = 0) {
  const { left, right, floor } = config.bowl, { body } = item, at = edges(item);
  const dx = Math.max(0, left - at.left - slack) - Math.max(0, at.right - right - slack), dy = -Math.max(0, at.bottom - floor - slack);
  if (dx || dy) Body.setPosition(body, { x: body.position.x + dx, y: body.position.y + dy });
}

function touch(item) {
  item.touched = true;
  item.landed ??= item.age;
}

export function stepWorld(world) {
  Engine.update(world.engine, config.step * 1000);
  for (const item of world.items) {
    item.age += config.step;
    keepInside(item, SLACK);
  }
  const same = [];
  for (const pair of world.engine.pairs.list) {
    if (!pair.isActive) continue;
    const a = pair.bodyA.plugin.item, b = pair.bodyB.plugin.item;
    if (a) touch(a);
    if (b) touch(b);
    if (a && b && a.stage === b.stage) {
      const p = a.body.position, q = b.body.position;
      same.push({ a, b, d: Math.hypot(p.x - q.x, p.y - q.y) });
    }
  }
  same.sort((p, q) => p.d - q.d);
  const used = new Set(), merged = [];
  for (const { a, b } of same) {
    if (used.has(a) || used.has(b)) continue;
    used.add(a).add(b);
    const p = itemPose(a), q = itemPose(b), x = (p.x + q.x) / 2, y = (p.y + q.y) / 2;
    removeItem(world, a);
    removeItem(world, b);
    if (a.stage < LAST) {
      const item = addItem(world, a.stage + 1, x, y);
      item.touched = item.made = true;
      keepInside(item);
    }
    merged.push({ stage: a.stage, x, y, from: [p, q] });
  }
  return merged;
}

function distanceTo(vertices, x, y) {
  let best = Infinity;
  vertices.forEach((a, i) => {
    const b = vertices[(i + 1) % vertices.length], dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(a.x + dx * t - x, a.y + dy * t - y));
  });
  return best;
}

// 누른 자리의 것. 살짝 빗나가면 가장 가까운 것을 골라 줘요.
export function itemAt(world, x, y) {
  const hit = world.items.find(i => Vertices.contains(i.body.vertices, { x, y }));
  if (hit) return hit;
  let best = null, least = config.tapSlack;
  for (const item of world.items) {
    const d = distanceTo(item.body.vertices, x, y);
    if (d <= least) { least = d; best = item; }
  }
  return best;
}
