import { oval, box, dome } from '../shapes.js';

export default {
  id: 'tteok', name: '떡', overText: '떡이 넘쳤어요!',
  colors: { bgTop: '#e9f3dc', bgBottom: '#f8ecd4', rim: '#dcb06f', rimDark: '#b98444', inside: '#fffaee' },
  shapes: [
    ['경단', 36, 36, oval(36, 36), '#f6d98c'],
    ['꿀떡', 50, 46, oval(50, 46), '#f9b3c4'],
    ['송편', 76, 48, oval(76, 48), '#b9dda6'],
    ['인절미', 66, 60, box(66, 60, 13), '#e0b771'],
    ['가래떡', 140, 42, box(140, 42, 20), '#fffdf9'],
    ['찹쌀떡', 94, 92, oval(94, 92), '#fbcfae'],
    ['바람떡', 152, 96, dome(152, 96, 22), '#d5c5ef'],
    ['쑥떡', 172, 116, oval(172, 116), '#8fb679'],
    ['백설기', 164, 148, box(164, 148, 20), '#faf0d6'],
    ['시루떡', 226, 176, box(226, 176, 18), '#c98472'],
  ],
};
