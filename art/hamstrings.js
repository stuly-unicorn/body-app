// X-ray view of the right thigh from behind: sit bone at the top, back of the knee at the bottom, outer side on the right.
import { C, B, L, O, join, bone, muscle } from './tissue.js';
import { section } from './section.js';

const THIGH = [[20, -20], [18, 10], [20, 40], [25, 68], [32, 94], [36, 116], [37, 136], [34, 152], [31, 172], [116, 172], [113, 152], [110, 136], [111, 116], [116, 94], [124, 68], [129, 40], [130, 10], [128, -20]];
const PUFF = { 1: [11, 8], 2: [11, 40], 3: [15, 70], 4: [24, 98], 13: [125, 98], 14: [134, 70], 15: [140, 40], 16: [137, 8] };
const outline = (a, b) => B(THIGH.map(([x, y], i) => { const to = PUFF[i], k = i < 9 ? a : b; return to ? [x + (to[0] - x) * k, y + (to[1] - y) * k] : [x, y]; }));

const FEMUR = join(L([92, -20], [77, 92], 7, 7), B([[69, 84], [84, 84], [89, 98], [99, 106], [104, 117], [102, 128], [94, 134], [84, 132], [77, 125], [75, 125], [67, 133], [56, 134], [48, 127], [47, 116], [53, 106], [64, 98]]));
const SHIN = B([[46, 139], [58, 137], [74, 140], [90, 137], [103, 139], [103, 149], [96, 172], [56, 172], [47, 149]]);
const FIBULA = join(O(108, 147, 5, 5.5), L([107, 150], [104, 172], 3.6));
const SIT_BONE = B([[36, -20], [64, -20], [67, -6], [63, 8], [55, 13], [46, 9], [40, -4]]);

const OUTER = { a: [[55, 6], [66, 28], [79, 54], [90, 82], [98, 112], [102, 143]], b: [[62, 3], [87, 22], [105, 48], [112, 78], [107, 112], [107, 144]], tear: 0.44, tendon: 0.76, strands: 8 };
const MIDDLE = { a: [[50, 8], [51, 34], [50, 62], [47, 90], [42, 118], [43, 152]], b: [[58, 8], [71, 34], [75, 62], [66, 90], [50, 118], [48, 152]], tear: 0.53, tendon: 0.68, strands: 7 };
const DEEP = { a: [[43, 6], [31, 32], [28, 62], [34, 90], [42, 118], [49, 146]], b: [[52, 8], [54, 34], [53, 62], [54, 90], [53, 118], [56, 144]], tear: 0.68, tendon: 0.86, strands: 6 };
const CORD = { from: [54, 4], to: [60, 29], r: 5 };
const SIDE = B([[108, -20], [128, -20], [128, 14], [126, 44], [120, 74], [113, 86], [114, 56], [106, 26]]);
const INSIDE = B([[22, -20], [42, -20], [42, 6], [32, 28], [26, 50], [22, 30], [20, 6]]);

const def = {
  id: 'hamstrings', outline,
  sore: [
    { kind: 'heat', x: 92, y: 46, r: 22 }, { kind: 'bruise', x: 40, y: 102, rx: 14, ry: 19 }, { kind: 'heat', x: 44, y: 46, r: 21 },
    { kind: 'bruise', x: 106, y: 104, rx: 13, ry: 19 }, { kind: 'swell', x: 20, y: 64, r: 24 }, { kind: 'swell', x: 128, y: 60, r: 25 },
  ],
  torn: [OUTER, MIDDLE, DEEP, CORD],
  late: [{ x: 86, y: 36, r: 7, long: 13, tilt: 58 }, { x: 61, y: 74, r: 7, long: 13, tilt: 96 }, { x: 38, y: 42, r: 6.5, long: 12, tilt: 98 }, { x: 103, y: 88, r: 6.5, long: 12, tilt: 76 }],
  wraps: [[[2, 74], [146, 82], 24], [[2, 81], [146, 89], 24], [[2, 88], [146, 96], 23]],
  hot: (x, y, a, b) => y < 112 && (x < 74 ? a : b),
  paint(c, k) {
    k.calm('sides', (s, colors) => { muscle(s, SIDE, { angle: 94, colors, round: 6 }); muscle(s, INSIDE, { angle: 100, colors, round: 6 }); });
    k.still('bones', (s) => { bone(s, FIBULA, 4); bone(s, SHIN, 7); bone(s, FEMUR, 7); bone(s, SIT_BONE, 7); FEMUR.edge().each((x, y) => { if (y > 118) s.set(x, y, C.cartilage[3]); }); SHIN.edge().each((x, y) => { if (y < 143) s.set(x, y, C.cartilage[2]); }); });
    k.tear(2, { see: 0.12, bones: 'bones' }); k.tear(1, { see: 0.12, bones: 'bones' }); k.tear(0, { see: 0.3, bones: 'bones' });
    k.late();
    k.tear(3);
  },
  muscles(c, m) {
    m.flesh(B([[58, 14], [78, 36], [96, 66], [100, 100], [104, 124], [100, 152], [46, 152], [46, 122], [60, 98], [70, 66], [62, 36]]), 84, m.deep);
    m.flesh(SIDE, 94); m.flesh(INSIDE, 100);
    m.flesh(B([[50, 172], [48, 146], [54, 132], [64, 128], [73, 136], [74, 172]]), 86); m.flesh(B([[76, 172], [77, 136], [86, 128], [97, 132], [102, 146], [100, 172]]), 94);
    m.flesh(B([[44, 6], [31, 32], [28, 62], [34, 90], [42, 116], [47, 138], [54, 134], [56, 104], [54, 62], [54, 34], [52, 8]]), 88);
    m.flesh(B([[50, 6], [51, 34], [50, 62], [47, 88], [43, 108], [49, 110], [64, 90], [75, 62], [71, 34], [59, 6]]), 92);
    m.flesh(B([[56, 4], [68, 28], [80, 54], [90, 82], [98, 110], [101, 126], [107, 126], [109, 104], [112, 78], [105, 48], [87, 22], [64, 0]]), 66);
    m.tendon([[46, 100], [44, 124], [44, 152]], 2, 4, m.pale); m.tendon([[103, 112], [105, 130], [106, 148]], 2.6, 5, m.pale);
    m.flesh(B([[26, -30], [100, -30], [96, -8], [76, 6], [52, 10], [32, 2]]), 30);
  },
};
export const { draw, focus, surface } = section(def);
export const shapes = { skin: () => outline(0, 0), FEMUR, SHIN, FIBULA, SIT_BONE, OUTER, MIDDLE, DEEP, CORD, SIDE, INSIDE };
