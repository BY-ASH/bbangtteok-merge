import tteok from './tteok.js';
import bread from './bread.js';
import { art } from '../art.js';
import { hullOf } from '../shapes.js';

const build = ({ names, ...theme }) => ({
  ...theme,
  art: `assets/${theme.id}.webp`,
  items: art[theme.id].map(({ rect, w, h, outline }, i) => ({ name: names[i], rect, w, h, hull: hullOf(outline) })),
});

export const themes = { tteok: build(tteok), bread: build(bread) };
