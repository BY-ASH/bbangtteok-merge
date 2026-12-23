import { oval, box, dome, shell, crescent, toast } from '../shapes.js';

export default {
  id: 'bread', name: '빵', overText: '빵이 넘쳤어요!',
  colors: { bgTop: '#ffe3dc', bgBottom: '#fff0d2', rim: '#e8bb80', rimDark: '#bd8246', inside: '#fffaf1' },
  shapes: [
    ['건빵', 40, 32, box(40, 32, 8), '#ecc685'],
    ['슈크림', 50, 46, oval(50, 46), '#fbe3ad'],
    ['마들렌', 70, 56, shell(70, 56), '#f5c851'],
    ['크루아상', 104, 64, crescent(104, 64), '#f0a04b'],
    ['바게트', 166, 46, box(166, 46, 22), '#c98a4b'],
    ['단팥빵', 104, 96, oval(104, 96), '#8f5230'],
    ['도넛', 124, 124, oval(124, 124), '#f59ab5', 21],
    ['식빵', 138, 132, toast(138, 132), '#fbe8c2'],
    ['멜론빵', 178, 136, dome(178, 136, 34), '#d3e594'],
    ['케이크', 220, 176, box(220, 176, 18), '#fff3ea'],
  ],
};
