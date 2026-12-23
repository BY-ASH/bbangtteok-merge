// 휴대폰 화면에 꽉 차게 맞추는 계산. 폭 540을 기준으로 하고, 남는 높이는 그릇 위아래로 나눠요.
import { config } from './config.js';

export function fitView(cssW, cssH, safeTop = 0, safeBottom = 0) {
  const { w, h, maxH } = config.view;
  const scale = Math.min(cssW / w, (cssH - safeTop - safeBottom) / h);
  const viewH = Math.min(maxH, cssH / scale);
  const topY = safeTop / scale, barDy = viewH - h - safeBottom / scale;
  return { scale, viewH, topY, barDy, bowlDy: (topY + barDy) / 2, offsetX: (cssW - w * scale) / 2, offsetY: (cssH - viewH * scale) / 2 };
}
