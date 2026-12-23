// 오래된 휴대폰(iOS 14~15, 옛 안드로이드)에 없는 기능 채우기. main.js가 가장 먼저 불러와요.
if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, writable: true, configurable: true });
}
Object.hasOwn ??= (o, key) => Object.prototype.hasOwnProperty.call(o, key);

// 모서리가 둥근 네모. 반지름은 숫자 하나 또는 [왼위, 오른위, 오른아래, 왼아래]
export function roundRect(x, y, w, h, radii = 0) {
  const [a, b, c, d] = (Array.isArray(radii) ? radii : [radii, radii, radii, radii]).map(r => Math.min(r, w / 2, h / 2));
  this.moveTo(x + a, y);
  this.arcTo(x + w, y, x + w, y + h, b);
  this.arcTo(x + w, y + h, x, y + h, c);
  this.arcTo(x, y + h, x, y, d);
  this.arcTo(x, y, x + w, y, a);
  this.closePath();
}
if (globalThis.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = roundRect;
