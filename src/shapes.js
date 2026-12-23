// 떡과 빵의 윤곽선. 가운데가 (0, 0)이고 폭 w, 높이 h에 딱 맞는 점 목록 [x, y][] 이에요.
const T = Math.PI * 2;

function fit(points, w, h) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return points.map(([x, y]) => [((x - x0) / (x1 - x0) - 0.5) * w, ((y - y0) / (y1 - y0) - 0.5) * h]);
}

function arc(cx, cy, rx, ry, from, to, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = from + (to - from) * i / n;
    return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
  });
}

export const oval = (w, h) => arc(0, 0, w / 2, h / 2, 0, T, 96).slice(0, -1);

export function box(w, h, r) {
  const a = w / 2 - r, b = h / 2 - r;
  return [...arc(a, b, r, r, 0, T / 4, 8), ...arc(-a, b, r, r, T / 4, T / 2, 8),
    ...arc(-a, -b, r, r, T / 2, T * 3 / 4, 8), ...arc(a, -b, r, r, T * 3 / 4, T, 8)];
}

// 반달·둥근 지붕
export function dome(w, h, r) {
  const a = w / 2, b = h / 2;
  return [...arc(a - r, b - r, r, r, 0, T / 4, 8), ...arc(-a + r, b - r, r, r, T / 4, T / 2, 8),
    ...arc(0, b - r, a, h - r, T / 2, T, 48).slice(1, -1)];
}

// 조개(마들렌)
export function shell(w, h) {
  return fit(dome(w, h, h * 0.24).map(([x, y]) => {
    if (y > h * 0.2) return [x * 0.82, y];
    const k = 1 + 0.045 * Math.abs(Math.sin(Math.atan2(y - h * 0.3, x) * 4));
    return [x * k, (y - h * 0.3) * k + h * 0.3];
  }), w, h);
}

// 초승달(크루아상)
export function crescent(w, h) {
  const tip = h * 0.13;
  return fit([...arc(0, 0, w / 2, h * 0.92, T / 2, T, 48), ...arc(w / 2 - tip, 0, tip, tip, 0, T / 2, 8),
    ...arc(0, 0, w / 2 - h * 0.26, h * 0.2, T, T / 2, 24).slice(1, -1), ...arc(-w / 2 + tip, 0, tip, tip, 0, T / 2, 8)], w, h);
}

// 식빵
export function toast(w, h) {
  const r = w * 0.1, a = w * 0.43 - r, b = h / 2 - r;
  return fit([...arc(a, b, r, r, 0, T / 4, 8), ...arc(-a, b, r, r, T / 4, T / 2, 8),
    ...arc(-w * 0.22, -h * 0.23, w * 0.28, h * 0.27, 2.5, 4.95, 20), ...arc(w * 0.22, -h * 0.23, w * 0.28, h * 0.27, 4.47, 6.92, 20)], w, h);
}

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

// 부딪힘에 쓰는 볼록한 바깥선. 점이 max개보다 많으면 가장 티 안 나는 점부터 빼요.
export function hullOf(points, max = 24) {
  const s = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = list => {
    const out = [];
    for (const p of list) {
      while (out.length > 1 && cross(out.at(-2), out.at(-1), p) <= 1e-9) out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  const hull = [...half(s), ...half(s.reverse())];
  while (hull.length > max) {
    // 맨 왼쪽 점(0번)은 남기고 하나 걸러 하나씩 빠지게 해서, 좌우가 같은 모양은 줄여도 좌우가 같아요.
    let least = 1, area = Infinity;
    for (let i = 1; i < hull.length; i++) {
      const a = Math.abs(cross(hull[i - 1], hull[i], hull[(i + 1) % hull.length]));
      if (a < area - 1e-6) { area = a; least = i; }
    }
    hull.splice(least, 1);
  }
  return hull;
}
