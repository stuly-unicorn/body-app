// X-ray view of the right thigh from the front: hip at the top, kneecap at the bottom, outer side on the left.
import { C, B, L, join, bone, muscle, fan, strap } from './tissue.js';
import { section } from './section.js';

const THIGH = [[28, -20], [21, 10], [17, 40], [19, 68], [26, 92], [35, 110], [40, 126], [42, 142], [43, 172], [104, 172], [107, 144], [110, 126], [119, 106], [127, 74], [131, 42], [130, 10], [126, -20]];
const PUFF = { 1: [15, 10], 2: [8, 40], 3: [9, 70], 4: [18, 96], 12: [129, 110], 13: [138, 78], 14: [141, 42], 15: [136, 10] };
const outline = (a, b) => B(THIGH.map(([x, y], i) => { const to = PUFF[i], k = i < 9 ? a : b; return to ? [x + (to[0] - x) * k, y + (to[1] - y) * k] : [x, y]; }));

const FEMUR = join(L([62, -20], [72, 84], 7, 7), B([[65, 78], [79, 78], [83, 96], [92, 108], [98, 118], [98, 130], [90, 138], [80, 136], [74, 131], [67, 136], [56, 138], [48, 130], [48, 118], [55, 107], [63, 95]]));
const SHIN = B([[49, 143], [62, 141], [74, 143], [86, 141], [99, 143], [100, 152], [94, 172], [56, 172], [49, 152]]);
const KNEECAP = B([[65, 104], [73, 101.5], [81, 104], [85, 112], [82, 121], [74, 127], [66, 121], [62, 112]]);

const LONG = { a: [[50, -20], [47, 10], [50, 44], [58, 76], [65, 98], [67, 106]], b: [[80, -20], [85, 10], [86, 44], [83, 76], [79.5, 98], [79, 106]], tear: 0.42, tendon: 0.8, strands: 8 };
const OUTER = { a: [[36, -16], [24, 18], [22, 50], [30, 80], [46, 102], [61, 112]], b: [[52, -16], [50, 18], [52, 50], [56, 78], [61, 96], [66, 106]], tear: 0.62, tendon: 0.88, strands: 8 };
const INNER = { a: [[83, 0], [86, 26], [87, 50], [87, 74], [84, 92], [81, 108]], b: [[88, 0], [100, 27], [110, 54], [116, 82], [110, 104], [86, 119]], tear: 0.73, tendon: 0.92, strands: 8 };
const CORD = { from: [73.5, 124], to: [74.5, 151], r: 4.6 };
const TAILOR = { a: [[66, -30], [90, -4], [107, 32], [114, 70], [110, 102], [101, 127], [97, 150]], b: [[84, -30], [104, -4], [117, 32], [122, 70], [117, 104], [106, 128], [102, 152]], tendon: 0.9, strands: 4 }; // the long thin strap down the inner side
const INSIDE = B([[88, -20], [126, -20], [130, 12], [124, 46], [114, 64], [100, 44], [88, 14]]);

const def = {
  id: 'quads', outline,
  sore: [
    { kind: 'heat', x: 74, y: 24, r: 23 }, { kind: 'bruise', x: 34, y: 92, rx: 16, ry: 17 }, { kind: 'heat', x: 38, y: 40, r: 21 },
    { kind: 'bruise', x: 106, y: 108, rx: 17, ry: 17 }, { kind: 'swell', x: 20, y: 60, r: 24 }, { kind: 'swell', x: 124, y: 74, r: 25 },
  ],
  torn: [LONG, OUTER, INNER, CORD],
  late: [{ x: 68, y: 66, r: 7, long: 13, tilt: 84 }, { x: 40, y: 30, r: 7, long: 13, tilt: 92 }, { x: 101, y: 62, r: 6.5, long: 12, tilt: 74 }, { x: 66, y: -1, r: 7, long: 12, tilt: 90 }].map((n) => (n.y < 6 ? { ...n, y: 9 } : n)),
  wraps: [[[2, 42], [146, 36], 24], [[2, 49], [146, 43], 24], [[2, 56], [146, 50], 23]],
  hot: (x, y, a, b) => y < 118 && (x < 74 ? a : b),
  paint(c, k) {
    k.calm('inside', (s, colors) => { muscle(s, INSIDE, { angle: 62, colors, round: 7 }); });
    k.still('bones', (s) => { bone(s, SHIN, 7); bone(s, FEMUR, 7); FEMUR.edge().each((x, y) => { if (y > 124) s.set(x, y, C.cartilage[3]); }); SHIN.edge().each((x, y) => { if (y < 146) s.set(x, y, C.cartilage[2]); }); });
    k.tear(1); k.tear(2);
    k.tear(0, { see: 0.34, bones: 'bones' });
    k.late();
    k.calm('tailor', (s, colors) => { fan(s, TAILOR, 3, 8, { colors }); });
    k.still('kneecap', (s) => bone(s, KNEECAP, 7));
    k.tear(3);
  },
  muscles(c, m) {
    m.flesh(INSIDE, 62);
    m.bone(SHIN, 8); m.bone(FEMUR, 7);
    m.flesh(B([[36, -20], [24, 18], [22, 50], [30, 80], [46, 103], [62, 114], [67, 106], [60, 86], [53, 50], [51, 18], [54, -20]]), 82);
    m.flesh(B([[80, 22], [87, 50], [86, 76], [81, 96], [80, 110], [88, 119], [108, 107], [117, 82], [111, 52], [98, 22]]), 108);
    m.flesh(B([[52, -20], [48, 10], [51, 44], [58, 74], [65, 92], [80, 92], [84, 74], [87, 44], [86, 10], [80, -20]]), 90);
    m.tendon([[72.5, 84], [73, 96], [73, 104]], 6, 4, m.pale);
    m.bone(KNEECAP, 7); m.tendon([[73.5, 125], [74.5, 154]], 4.4, 5, m.pale);
    m.sheet([54, 112], [50, 142], 3); m.sheet([92, 112], [98, 142], 3);
    m.flesh(B([[66, -30], [90, -4], [107, 32], [114, 70], [110, 102], [100, 128], [97, 152], [103, 152], [107, 128], [118, 104], [122, 70], [118, 32], [105, -4], [84, -30]]), 80);
  },
};
export const { draw, focus, surface } = section(def);
export const shapes = { skin: () => outline(0, 0), FEMUR, SHIN, KNEECAP, LONG, OUTER, INNER, CORD, TAILOR, INSIDE };
