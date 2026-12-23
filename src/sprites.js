// 떡·빵 그림 불러오기와 그리기
import { ART } from './art.js';
import { makeFaces, drawFace } from './render/faces.js';

const images = {};

function loadOne(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

// 휴대폰 인터넷이 잠깐 끊겨도 괜찮게 세 번까지 다시 받아요.
export async function loadSprites(themes) {
  makeFaces();
  await Promise.all(Object.values(themes).filter(t => !images[t.id]).map(async theme => {
    for (let n = 0; ; n++) {
      try { images[theme.id] = await loadOne(theme.art + (n ? `?retry=${n}` : '')); return; } catch (error) {
        if (n === 2) throw error;
        await new Promise(r => setTimeout(r, 500 * (n + 1)));
      }
    }
  }));
}

// pop: [가로, 세로] 배율. 기울어진 것도 화면 기준으로 눌려요.
export function drawItem(ctx, theme, stage, x, y, { angle = 0, scale = 1, pop = [1, 1], mood = 'normal' } = {}) {
  const { rect: [sx, sy, sw, sh], face: [fx, fy, size] } = theme.items[stage - 1], k = theme.scale / ART.quality;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * pop[0], scale * pop[1]);
  ctx.rotate(angle);
  ctx.drawImage(images[theme.id], sx, sy, sw, sh, -sw * k / 2, -sh * k / 2, sw * k, sh * k);
  drawFace(ctx, mood, fx * theme.scale, fy * theme.scale, size * theme.scale);
  ctx.restore();
}

// 버튼과 창에 넣는 작은 그림
export function thumb(theme, stage, width, height, mood) {
  const canvas = document.createElement('canvas'), dpr = Math.min(3, devicePixelRatio || 1), it = theme.items[stage - 1];
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  drawItem(ctx, theme, stage, width / 2, height / 2, { scale: Math.min((width - 5) / it.w, (height - 5) / it.h), mood });
  return canvas;
}
