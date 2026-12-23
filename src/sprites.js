// 떡·빵 그림 불러오기와 그리기
import { ART } from './art.js';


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
export async function loadSprites(themes, version) {
  await Promise.all(Object.values(themes).filter(t => !images[t.id]).map(async theme => {
    for (let n = 0; ; n++) {
      try { images[theme.id] = await loadOne(`${theme.art}?v=${version}${n ? '-' + n : ''}`); return; } catch (error) {
        if (n === 2) throw error;
        await new Promise(r => setTimeout(r, 500 * (n + 1)));
      }
    }
  }));
}

export function drawSprite(ctx, theme, stage, x, y, angle = 0, scale = 1) {
  const { rect: [sx, sy, sw, sh] } = theme.items[stage - 1], k = scale * theme.scale / ART.quality, w = sw * k, h = sh * k;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(images[theme.id], sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
}
