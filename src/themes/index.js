import tteok from './tteok.js';
import bread from './bread.js';
import { hullOf } from '../shapes.js';

const build = ({ shapes, ...theme }) => ({
  ...theme,
  items: shapes.map(([name, w, h, outline, color, hole = 0]) => ({ name, w, h, outline, hull: hullOf(outline), color, hole })),
});

export const themes = { tteok: build(tteok), bread: build(bread) };
