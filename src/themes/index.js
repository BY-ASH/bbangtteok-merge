import tteok from './tteok.js';
import bread from './bread.js';
import { art } from '../art.js';
import { hullOf } from '../shapes.js';
import { config } from '../config.js';

const build = ({ names, ...theme }, k = config.itemScale[theme.id]) => ({
  ...theme,
  scale: k,
  art: `assets/${theme.id}.webp`,
  items: art[theme.id].map(({ rect, w, h, face, outline }, i) => ({ name: names[i], rect, face, w: w * k, h: h * k, hull: hullOf(outline.map(([x, y]) => [x * k, y * k])) })),
});

export const themes = { tteok: build(tteok), bread: build(bread) };
