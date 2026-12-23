// X-ray view of the right glute from behind: tailbone at the left edge, outer hip at the right.
import { C, B, L, O, join, bone, muscle } from './tissue.js';
import { section } from './section.js';

const SIDE = [[96, -20], [98, -4], [106, 10], [116, 26], [125, 46], [131, 68], [134, 90], [132, 112], [127, 134], [122, 172]];
const PUFF = { 1: [101, -4], 2: [116, 8], 3: [128, 24], 4: [136, 44], 5: [138, 66] }, LOW = { 6: [143, 92], 7: [143, 114], 8: [135, 138] };
const outline = (a, b) => B([[-30, 172], [-30, -20], ...SIDE.map(([x, y], i) => { const to = PUFF[i] ?? LOW[i], k = PUFF[i] ? a : b; return to ? [x + (to[0] - x) * k, y + (to[1] - y) * k] : [x, y]; })]);

const PELVIS = B([[40, 58], [38, 44], [42, 30], [52, 17], [66, 8], [82, 5], [97, 8], [107, 16], [110, 28], [106, 40], [98, 52], [94, 64], [94, 78], [88, 94], [80, 105], [76, 116], [71, 126], [61, 131], [52, 127], [49, 116], [52, 104], [47, 92], [54, 84], [58, 74], [52, 65]]);
const SACRUM = B([[-6, 22], [12, 22], [27, 22], [37, 28], [41, 40], [38, 56], [31, 70], [24, 82], [19, 94], [12, 100], [-6, 100]]);
const TAIL = B([[4, 101], [10, 100], [15, 102], [14, 110], [11, 119], [7, 117], [5, 109]]);
const THIGH = join(L([80, 86], [106, 97], 8, 9), O(79, 86, 13), B([[98, 84], [105, 76], [113, 74], [120, 80], [121, 92], [120, 104], [115, 118], [112, 136], [110, 172], [92, 172], [93, 136], [92, 122], [90, 110], [95, 102]]));

// The big glute muscle, torn in two places, the side one above it, and the long band down the outer thigh.
const SIDE_ONE = { a: [[56, 22], [62, 40], [78, 58], [98, 72], [110, 84]], b: [[104, 6], [110, 26], [116, 46], [120, 64], [121, 82]], tear: 0.36, tendon: 0.84, strands: 11 };
const UPPER = { a: [[41, 22], [62, 42], [86, 62], [106, 80], [118, 94]], b: [[27, 64], [48, 84], [74, 102], [98, 112], [117, 116]], tear: 0.45, tendon: 0.84, strands: 9 };
const LOWER = { a: [[26, 65], [47, 85], [73, 103], [97, 113], [116, 117]], b: [[10, 108], [28, 128], [56, 142], [88, 144], [114, 136]], tear: 0.56, tendon: 0.86, strands: 9 };
const CORD = { from: [118, 98], to: [116, 146], r: 4.2 };
const BACK = [B([[50, 126], [72, 126], [78, 150], [80, 172], [48, 172], [47, 146]]), B([[78, 128], [92, 126], [94, 172], [82, 172]])];
const BELOW = B([[112, 112], [122, 112], [125, 134], [120, 172], [108, 172], [110, 138]]);

const def = {
  id: 'glutes', outline,
  sore: [
    { kind: 'heat', x: 46, y: 60, r: 22 }, { kind: 'bruise', x: 104, y: 132, rx: 18, ry: 13 }, { kind: 'heat', x: 100, y: 92, r: 21 },
    { kind: 'bruise', x: 34, y: 116, rx: 17, ry: 14 }, { kind: 'swell', x: 120, y: 44, r: 23 }, { kind: 'swell', x: 126, y: 108, r: 22 },
  ],
  torn: [SIDE_ONE, UPPER, LOWER, CORD],
  late: [{ x: 86, y: 32, r: 7, long: 12, tilt: 62 }, { x: 80, y: 78, r: 7.5, long: 14, tilt: 40 }, { x: 46, y: 104, r: 7, long: 13, tilt: 38 }, { x: 92, y: 130, r: 6.5, long: 13, tilt: 10 }],
  wraps: [[[-14, 18], [150, 10], 24], [[-14, 11], [150, 3], 23]],
  hot: (x, y, a, b) => (x > 60 && y < 74 ? a : b && x > 60 && y >= 74 && y < 142),
  paint(c, k) {
    k.calm('back', (s, colors) => { BACK.forEach((m, i) => muscle(s, m, { angle: i ? 92 : 86, colors, round: 6 })); muscle(s, BELOW, { angle: 96, colors, round: 5 }); });
    k.still('bones', (s) => {
      bone(s, PELVIS, 7); bone(s, THIGH, 7); bone(s, TAIL, 4); bone(s, SACRUM, 7);
      for (const [x, y] of [[27, 36], [25, 50], [22, 63], [18, 76]]) { O(x, y, 3, 2.3).each((i, j) => s.set(i, j, C.bone[1])); O(x, y - 0.4, 2.2, 1.5).each((i, j) => s.set(i, j, C.bone[0])); }
      join(L([8, 28], [8, 86], 2.4, 1.6), ...[[31, 4.6], [44, 4.4], [57, 4], [69, 3.2]].map(([y, r]) => O(8, y, r * 0.9, r))).each((x, y) => s.blend(x, y, C.bone[4], 0.7));
    });
    k.tear(0, { see: 0.3, bones: 'bones' });
    k.tear(1, { see: 0.3, bones: 'bones' }); k.tear(2, { see: 0.3, bones: 'bones' });
    k.late();
    k.tear(3);
  },
  muscles(c, m) {
    m.flesh(B([[-10, -20], [28, -20], [34, 6], [28, 22], [12, 30], [-10, 30]]), 88, m.deep);
    m.bone(B([[-8, 20], [18, 22], [30, 28], [30, 44], [22, 66], [14, 90], [10, 112], [-8, 112]]), 7);
    BACK.forEach((b, i) => m.flesh(b, i ? 92 : 86)); m.flesh(BELOW, 96);
    m.flesh(B([[44, 22], [54, 12], [70, 5], [88, 3], [104, 8], [114, 26], [122, 50], [124, 80], [110, 88], [84, 66], [58, 44]]), 58);
    m.flesh(B([[41, 22], [62, 40], [86, 60], [106, 78], [119, 94], [120, 116], [114, 136], [88, 145], [56, 143], [28, 129], [9, 108], [16, 88], [27, 64], [34, 44]]), 38, m.colors, 12);
    m.tendon([[119, 92], [120, 116], [117, 146], [115, 172]], 4, 5, m.pale);
    for (let i = 0; i < 3; i++) m.tendon([[33 - i * 8, 36 + i * 24], [37 - i * 8, 42 + i * 24]], 1.6, i, m.cord);
  },
};
export const { draw, focus, surface } = section(def);
export const shapes = {
  skin: () => outline(0, 0), PELVIS, SACRUM, TAIL, THIGH, SIDE_ONE, UPPER, LOWER, CORD, BACK, BELOW,
  HOLES: [[27, 36], [25, 50], [22, 63], [18, 76]], RIDGE: join(L([8, 28], [8, 86], 2.4, 1.6), ...[[31, 4.6], [44, 4.4], [57, 4], [69, 3.2]].map(([y, r]) => O(8, y, r * 0.9, r))),
};
