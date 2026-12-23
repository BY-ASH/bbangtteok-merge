// 배경과 그릇. 바뀌지 않는 그림이라 한 번만 그려 두고 계속 써요.
import { config } from '../config.js';

const { left, right, floor, line } = config.bowl;
const TOP = line - 22, WALL = 27, BASE = 31, L = left - WALL, R = right + WALL;

function path(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function across(g, x0, x1, stops) {
  const paint = g.createLinearGradient(x0, 0, x1, 0);
  stops.forEach(([at, color]) => paint.addColorStop(at, color));
  return paint;
}
function down(g, y0, y1, stops) {
  const paint = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([at, color]) => paint.addColorStop(at, color));
  return paint;
}

// 떡: 대나무 찜기
function steamer(g) {
  for (const [x, flip] of [[L, 1], [right, -1]]) {
    path(g, x, TOP, WALL, floor - TOP + 8, flip > 0 ? [13, 3, 0, 0] : [3, 13, 0, 0]);
    g.fillStyle = across(g, x, x + WALL, [[0, '#a9743a'], [0.3, '#e9c384'], [0.6, '#d7a65f'], [1, '#a87439']]);
    g.fill();
    g.save();
    g.clip();
    for (let i = 1; i < 4; i++) {
      g.fillStyle = 'rgba(110, 66, 24, .28)';
      g.fillRect(x + WALL * i / 4 - 0.8, TOP, 1.6, floor);
      g.fillStyle = 'rgba(255, 240, 205, .35)';
      g.fillRect(x + WALL * i / 4 + 0.8, TOP, 1.2, floor);
    }
    g.restore();
  }
  path(g, L - 4, floor, R - L + 8, BASE, [4, 4, 20, 20]);
  g.fillStyle = down(g, floor, floor + BASE, [[0, '#f0cf94'], [0.45, '#d9a961'], [1, '#a06c33']]);
  g.fill();
  g.save();
  g.clip();
  for (let x = L; x < R; x += 23) {
    g.fillStyle = 'rgba(110, 66, 24, .22)';
    g.fillRect(x, floor, 1.6, BASE);
  }
  g.restore();
  for (const y of [TOP + 14, (TOP + floor) / 2 - 12, floor - 34]) {
    for (const x of [L - 4, right - 1]) {
      path(g, x, y, WALL + 5, 24, 6);
      g.fillStyle = down(g, y, y + 24, [[0, '#f7dda9'], [0.5, '#e2b56d'], [1, '#b27d3f']]);
      g.fill();
      g.strokeStyle = 'rgba(120, 72, 28, .45)';
      g.lineWidth = 1.4;
      g.stroke();
      g.strokeStyle = '#8a5526';
      g.lineWidth = 2.4;
      for (const k of [-1, 1]) {
        g.beginPath();
        g.moveTo(x + (WALL + 5) / 2 - 5, y + 12 - k * 7);
        g.lineTo(x + (WALL + 5) / 2 + 5, y + 12 + k * 7);
        g.stroke();
      }
    }
  }
}

// 빵: 버드나무 바구니
function basket(g) {
  const knot = (x, y, w, h, tilt) => {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    path(g, -w / 2, -h / 2, w, h, h / 2);
    g.fillStyle = down(g, -h / 2, h / 2, [[0, '#f3cd92'], [0.5, '#d9a25c'], [1, '#a66c33']]);
    g.fill();
    g.strokeStyle = 'rgba(110, 62, 24, .5)';
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  };
  g.fillStyle = '#8f5b2b';
  path(g, L + 1, TOP + 6, WALL - 3, floor - TOP, 8);
  g.fill();
  path(g, right + 2, TOP + 6, WALL - 3, floor - TOP, 8);
  g.fill();
  path(g, L, floor, R - L, BASE - 3, [4, 4, 22, 22]);
  g.fill();
  for (let y = floor - 4, i = 0; y > TOP + 12; y -= 11.5, i++) {
    const shift = i % 2 ? 4 : -4;
    knot(L + WALL / 2 + shift, y, 23, 12.5, 0.34);
    knot(right + WALL / 2 - shift, y, 23, 12.5, -0.34);
  }
  for (let row = 0; row < 3; row++) {
    const y = floor + 6 + row * 9.5, inset = row === 2 ? 12 : 0;
    for (let x = L + 14 + inset + (row % 2) * 14; x < R - 8 - inset; x += 28) knot(x, y, 31, 12.5, row % 2 ? 0.13 : -0.13);
  }
  for (const x of [L - 3, right - 3]) {
    for (let i = 0; i < 4; i++) knot(x + 5 + i * 8, TOP + 4, 17, 15, 0.9);
  }
}

function inside(g, theme) {
  path(g, left, TOP, right - left, floor - TOP, 5);
  g.fillStyle = theme.colors.inside;
  g.fill();
  g.save();
  g.clip();
  if (theme.id === 'tteok') {
    g.fillStyle = 'rgba(190, 150, 90, .07)';
    for (let y = TOP; y < floor; y += 26) g.fillRect(left, y, right - left, 13);
  } else {
    g.fillStyle = 'rgba(255, 130, 130, .055)';
    for (let x = left; x < right; x += 46) g.fillRect(x, TOP, 23, floor);
    for (let y = floor; y > TOP; y -= 46) g.fillRect(left, y - 23, right - left, 23);
  }
  g.fillStyle = across(g, left, right, [[0, 'rgba(110, 65, 28, .2)'], [0.045, 'rgba(110, 65, 28, 0)'], [0.955, 'rgba(110, 65, 28, 0)'], [1, 'rgba(110, 65, 28, .2)']]);
  g.fillRect(left, TOP, right - left, floor);
  g.fillStyle = down(g, floor - 46, floor, [[0, 'rgba(110, 65, 28, 0)'], [1, 'rgba(110, 65, 28, .16)']]);
  g.fillRect(left, floor - 46, right - left, 46);
  g.restore();
}

function backdrop(g, colors, w, h) {
  g.fillStyle = down(g, 0, h, [[0, colors.bgTop], [1, colors.bgBottom]]);
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255, 255, 255, .3)';
  const gap = Math.max(46, w / 8);
  for (let y = gap / 2, row = 0; y < h + gap; y += gap * 0.8, row++) {
    for (let x = row % 2 ? 0 : gap / 2; x < w + gap; x += gap) {
      g.beginPath();
      g.arc(x, y, gap * 0.075, 0, Math.PI * 2);
      g.fill();
    }
  }
}

export function paintScene(canvas, theme, view, withBowl) {
  const scene = document.createElement('canvas');
  scene.width = canvas.width;
  scene.height = canvas.height;
  const g = scene.getContext('2d'), k = view.scale * view.dpr;
  g.save();
  g.scale(view.dpr, view.dpr);
  backdrop(g, theme.colors, canvas.width / view.dpr, canvas.height / view.dpr);
  g.restore();
  if (!withBowl) return scene;
  g.setTransform(k, 0, 0, k, view.offsetX * view.dpr, (view.offsetY + view.bowlDy * view.scale) * view.dpr);
  g.fillStyle = 'rgba(120, 75, 35, .16)';
  g.beginPath();
  g.ellipse((left + right) / 2, floor + BASE, (right - left) / 2 + 26, 13, 0, 0, Math.PI * 2);
  g.fill();
  inside(g, theme);
  (theme.id === 'tteok' ? steamer : basket)(g);
  return scene;
}
