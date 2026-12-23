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
  // 맨 위·아래·왼쪽·오른쪽 점은 남겨서 크기가 그림과 똑같게 해요.
  const ends = [0, 1].flatMap(k => [Math.min, Math.max].map(f => [k, f(...hull.map(p => p[k]))]));
  const isEnd = p => ends.some(([k, v]) => Math.abs(p[k] - v) < 0.01);
  while (hull.length > max) {
    let least = 0, area = Infinity;
    for (let i = 0; i < hull.length; i++) {
      if (isEnd(hull[i])) continue;
      const a = Math.abs(cross(hull.at(i - 1), hull[i], hull[(i + 1) % hull.length]));
      if (a < area - 1e-6) { area = a; least = i; }
    }
    // 좌우가 같은 모양은 반대쪽 짝도 함께 빼야 한쪽으로 기울지 않아요.
    const [x, y] = hull[least], twin = hull.findIndex((p, i) => i !== least && Math.hypot(p[0] + x, p[1] - y) < 0.02);
    for (const i of [least, twin].filter(i => i >= 0).sort((p, q) => q - p)) hull.splice(i, 1);
  }
  return hull;
}
