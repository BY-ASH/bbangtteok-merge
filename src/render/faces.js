// 얼굴 네 가지를 미리 그려 두고, 떡·빵 위에 올려요.
const S = 170, W = S * 1.4, H = S * 0.95, CX = W / 2, CY = S * 0.42;
let sheets = null;

function sheet(paint) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(W);
  canvas.height = Math.ceil(H);
  const g = canvas.getContext('2d');
  g.translate(CX, CY);
  g.lineCap = g.lineJoin = 'round';
  paint(g);
  return canvas;
}

function cheeks(g) {
  for (const k of [-1, 1]) {
    const x = k * S * 0.47, y = S * 0.13, r = S * 0.15, glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, 'rgba(255, 92, 110, .62)');
    glow.addColorStop(0.55, 'rgba(255, 100, 118, .34)');
    glow.addColorStop(1, 'rgba(255, 110, 125, 0)');
    g.save();
    g.translate(x, y);
    g.scale(1.1, 0.78);
    g.translate(-x, -y);
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
}

const dot = (g, x, y, rx, ry, color, turn = 0) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); g.fill(); };

function eyes(g, grow = 1) {
  const r = S * 0.105 * grow;
  for (const k of [-1, 1]) {
    g.save();
    g.translate(k * S * 0.27, 0);
    dot(g, 0, r * 0.12, r * 1.12, r * 1.38, 'rgba(255, 255, 255, .38)');
    const shade = g.createLinearGradient(0, -r * 1.25, 0, r * 1.25);
    shade.addColorStop(0, '#1f100c');
    shade.addColorStop(0.6, '#3a1e16');
    shade.addColorStop(1, '#7a4632');
    dot(g, 0, 0, r, r * 1.25, shade);
    dot(g, -r * 0.3, -r * 0.48, r * 0.4, r * 0.46, '#fff', -0.3);
    dot(g, r * 0.36, r * 0.5, r * 0.18, r * 0.18, 'rgba(255, 255, 255, .8)');
    g.restore();
  }
}

// up이 참이면 ^ ^, 거짓이면 감은 눈
function shutEyes(g, up) {
  const r = S * 0.1;
  for (const [color, width] of [['rgba(255, 255, 255, .45)', 0.085], ['#3a1e16', 0.05]]) {
    g.strokeStyle = color;
    g.lineWidth = S * width;
    for (const k of [-1, 1]) {
      const x = k * S * 0.27;
      g.beginPath();
      g.moveTo(x - r, up ? r * 0.55 : 0);
      g.quadraticCurveTo(x, up ? -r * 1.35 : r * 0.95, x + r, up ? r * 0.55 : 0);
      g.stroke();
    }
  }
}

function smile(g) {
  g.strokeStyle = '#4a251b';
  g.lineWidth = S * 0.034;
  g.beginPath();
  g.moveTo(-S * 0.085, S * 0.1);
  g.quadraticCurveTo(-S * 0.045, S * 0.175, 0, S * 0.115);
  g.quadraticCurveTo(S * 0.045, S * 0.175, S * 0.085, S * 0.1);
  g.stroke();
}

function laugh(g) {
  g.fillStyle = '#7d2f2b';
  g.strokeStyle = '#4a251b';
  g.lineWidth = S * 0.026;
  g.beginPath();
  g.moveTo(-S * 0.1, S * 0.09);
  g.quadraticCurveTo(0, S * 0.13, S * 0.1, S * 0.09);
  g.quadraticCurveTo(S * 0.075, S * 0.25, 0, S * 0.25);
  g.quadraticCurveTo(-S * 0.075, S * 0.25, -S * 0.1, S * 0.09);
  g.fill();
  g.save();
  g.clip();
  dot(g, 0, S * 0.245, S * 0.065, S * 0.05, '#ff8a93');
  g.restore();
  g.stroke();
}

function gasp(g) {
  dot(g, 0, S * 0.17, S * 0.05, S * 0.062, '#6b2a26');
  g.strokeStyle = '#4a251b';
  g.lineWidth = S * 0.032;
  for (const k of [-1, 1]) {
    g.beginPath();
    g.moveTo(k * S * 0.16, -S * 0.235);
    g.lineTo(k * S * 0.35, -S * 0.185);
    g.stroke();
  }
  g.fillStyle = '#8fd0ff';
  g.strokeStyle = 'rgba(255, 255, 255, .9)';
  g.lineWidth = S * 0.02;
  g.beginPath();
  g.moveTo(S * 0.5, -S * 0.3);
  g.quadraticCurveTo(S * 0.6, -S * 0.13, S * 0.5, -S * 0.12);
  g.quadraticCurveTo(S * 0.4, -S * 0.13, S * 0.5, -S * 0.3);
  g.fill();
  g.stroke();
}

export function makeFaces() {
  sheets = {
    normal: sheet(g => { cheeks(g); eyes(g); smile(g); }),
    blink: sheet(g => { cheeks(g); shutEyes(g, false); smile(g); }),
    happy: sheet(g => { cheeks(g); shutEyes(g, true); laugh(g); }),
    worry: sheet(g => { cheeks(g); eyes(g, 0.92); gasp(g); }),
  };
}

// (x, y)는 두 눈의 가운데, size는 얼굴 너비
export function drawFace(ctx, mood, x, y, size) {
  const k = size / S;
  ctx.drawImage(sheets[mood], x - CX * k, y - CY * k, W * k, H * k);
}
