// The full-body map: front and back views, split into tappable sections.
import { Canvas, Mask, blob, limb, ellipse, shade, path, curve, ramp, hex, mix } from './pixel.js';
import { SECTIONS } from '../data/sections.js';

export const W = 112, H = 214;
const MID = W / 2;

export const LEVELS = {
  unset:   ramp('#141c30', '#2a3656', '#40507a', '#5d719e', '#8598c2'),
  red:     ramp('#3a0714', '#861126', '#cb2a36', '#f2584f', '#ff9d86'),
  orange:  ramp('#3d1605', '#93400d', '#d96d18', '#f99a3e', '#ffcb8c'),
  yellow:  ramp('#3a2c04', '#8d6e0e', '#d2ab1d', '#f4d448', '#fff0a3'),
  green:   ramp('#062b16', '#13643a', '#259f55', '#55d07b', '#a8f3b5'),
  evolved: ramp('#052a3a', '#0c6884', '#19aecb', '#62e4f3', '#dcffff'),
};
const GAP = hex('#070c18'), SKIN = hex('#16294d'), RIM = hex('#4a7fc0'), RIM_IN = hex('#21406f');
export const BONE = ramp('#4c5876', '#8c97ad', '#c3c9cf', '#eceadb', '#fffdf0');

// Every shape is drawn for one half of the body: [distance from the midline, height]. The other half is mirrored.
// `f` is the direction the muscle fibers run, in degrees.
export const FRONT = [
  ['neck', [[0, 33], [3.5, 33], [3, 40], [1, 44], [0, 44]], 90],
  ['neck', [[4, 32], [7, 30], [7.5, 35], [4.5, 41], [1.5, 45], [2, 40]], 70],
  ['upperBack', [[7.5, 35], [10, 39], [18, 42.5], [21, 44], [12, 44.5], [4.5, 44], [6.5, 40]], 20],
  ['shoulders', [[17.5, 46], [23, 44], [29.5, 46.5], [33.5, 53], [34, 61], [31.5, 68], [28, 63], [24.5, 56], [20, 50.5]], 62],
  ['chest', [[0.6, 48], [9, 46.5], [17, 47.5], [22, 53], [26, 60.5], [23, 67], [15, 70.5], [6, 70], [0.6, 67]], 12],
  ['biceps', [[34, 63.5], [36.5, 70], [38.5, 79], [38, 85], [36.5, 80], [34, 71]], 80],
  ['biceps', [[26.5, 62], [30.5, 68], [33.5, 71], [36, 78], [36.5, 85], [32.5, 86], [29, 80], [26.5, 71]], 78],
  ['hands', [[36.5, 91.5], [40, 89], [43.5, 95], [45.5, 104], [45, 111], [42, 111.5], [40, 102]], 74],
  ['hands', [[32.5, 90.5], [36, 92], [39.5, 101], [41.5, 112], [38.5, 112.5], [35, 104], [32, 96]], 74],
  ['hands', [[38.6, 113], [45, 112], [48, 116], [49.5, 122], [45, 123.5], [40.5, 123.5], [39.4, 118]], 0],
  ['hands', [[38.4, 113.6], [39.4, 118], [38, 122], [36.6, 127], [34.6, 127], [35, 121], [36.4, 116]], 0],
  ['hands', [[40.4, 123.5], [42.8, 123.5], [43.2, 129], [42.8, 133.4], [41, 133.4], [40.4, 128]], 0],
  ['hands', [[42.8, 123.5], [45.2, 123.5], [46, 130], [45.8, 135.4], [44, 135.4], [43.2, 129]], 0],
  ['hands', [[45.2, 123], [47.4, 123], [48.6, 129], [48.8, 134.4], [47, 134.4], [46, 129]], 0],
  ['hands', [[47.4, 122.6], [49.6, 122], [51, 126.5], [51.4, 131], [49.8, 131.4], [48.6, 127]], 0],
  ['core', [[17.5, 70.5], [23.5, 68], [22.5, 74], [20.5, 79], [18, 76]], 25],
  ['core', [[9, 72], [16, 71], [18.5, 77], [20, 80], [17.5, 87], [17.5, 92], [19, 98.5], [13, 99], [9.5, 95], [8.8, 84]], 60],
  ['core', [[0.6, 71.5], [7.5, 71.5], [8, 75], [7.5, 78], [0.6, 78.5]], 90],
  ['core', [[0.6, 79.5], [7.5, 79], [8, 82], [7.5, 85.5], [0.6, 86]], 90],
  ['core', [[0.6, 87], [7.8, 86.5], [8.2, 90], [8, 94], [0.6, 94.5]], 90],
  ['core', [[0.6, 95.5], [8, 95], [8, 100], [5, 106], [2, 110], [0.6, 110]], 90],
  ['hips', [[9.5, 97.5], [14, 100], [19, 99.5], [21, 104.5], [22.5, 111], [20, 114.5], [16, 112], [12, 108], [8.5, 103]], 55],
  ['hips', [[7.5, 104], [11.5, 109], [9, 112.5], [4, 112], [2.5, 111]], 45],
  ['quads', [[19.5, 115.5], [22.5, 113], [24, 122], [23, 134], [19, 144.5], [16.5, 142], [19, 130]], 82],
  ['quads', [[1.2, 112], [5, 113.5], [9, 114], [8.5, 121], [6.5, 130], [4, 135], [2, 126]], 70],
  ['quads', [[8, 128], [9, 139], [11.5, 145], [8.5, 148], [5, 145], [4.5, 136]], 70],
  ['quads', [[11, 111], [14, 111.5], [18.5, 116], [18.5, 128], [16, 141], [13, 145], [10, 139], [8.8, 126]], 86],
  ['knees', [[6, 149], [9, 148.5], [12.5, 146], [16.5, 144.5], [19, 146], [18.5, 152], [17.5, 158.5], [12, 160.5], [6.5, 158.5], [5.5, 153]], 90],
  ['calves', [[5.5, 159.5], [8, 161], [8, 172], [8.5, 184], [6, 178], [4, 169]], 85],
  ['calves', [[17.5, 159.5], [20, 165], [20, 174], [17, 187], [15.5, 188], [17, 175]], 85],
  ['calves', [[9, 161.5], [16.5, 160], [17, 169], [15, 182], [14, 191], [9, 191], [8.8, 178]], 82],
  ['ankles', [[8.6, 185], [15.2, 184], [15, 191], [16.5, 197], [20, 203], [19, 206.5], [10, 206.5], [8, 201], [8.8, 192]], 85],
  ['elbows', [[30.4, 82.5], [34.5, 84], [38.6, 82.5], [40.6, 87], [40.6, 92.5], [36.5, 94.5], [32.6, 93.5], [30.8, 88]], 10],
];
export const BACK = [
  ['neck', [[0, 31], [6, 30], [7.5, 35], [5, 41], [0, 42]], 80],
  ['upperBack', [[0, 42.5], [5, 41], [8, 36], [10, 39.5], [18, 43], [22, 46], [15, 50], [9, 56], [5, 67], [0, 78]], 25],
  ['shoulders', [[20.5, 47], [25, 44.5], [30, 46.5], [33.5, 53], [34, 61], [31.5, 67.5], [28.5, 61], [24, 53]], 62],
  ['shoulders', [[15.6, 50.4], [20.4, 47.2], [23.6, 52.6], [21, 51.8]], 20],
  ['shoulders', [[10.5, 56], [15.5, 51], [21.5, 52], [25, 57], [21, 58.5], [14, 59.5], [9.5, 60]], 8],
  ['shoulders', [[9, 61], [14, 60.5], [21.5, 59.5], [26, 58.5], [28.5, 63.5], [23, 66], [16, 69.5], [10.5, 69], [7.5, 66]], 155],
  ['upperBack', [[6.5, 68], [10, 70.5], [16, 71], [23, 67.5], [27, 65.5], [25, 73], [21, 81], [17.5, 88], [13, 88], [8, 84], [3, 75.5]], 58],
  ['biceps', [[34.2, 63], [37, 70], [38.8, 79], [38, 86], [35.5, 80], [33.5, 72]], 80],
  ['biceps', [[28.5, 64], [31.5, 69], [34, 75], [35.8, 84], [33.5, 87], [30, 82], [27.5, 74]], 78],
  ['hands', [[37.5, 92.5], [40.5, 90], [44, 96], [45.8, 104], [45, 111], [42, 111.5], [40.5, 102]], 74],
  ['hands', [[32.5, 91.5], [36.5, 93], [39.8, 102], [41.5, 112], [38.5, 112.5], [35, 104], [32, 97]], 74],
  ['hands', [[38.6, 113], [45, 112], [48, 116], [49.5, 122], [45, 123.5], [40.5, 123.5], [39.4, 118]], 0],
  ['hands', [[38.4, 113.6], [39.4, 118], [38, 122], [36.6, 127], [34.6, 127], [35, 121], [36.4, 116]], 0],
  ['hands', [[40.4, 123.5], [42.8, 123.5], [43.2, 129], [42.8, 133.4], [41, 133.4], [40.4, 128]], 0],
  ['hands', [[42.8, 123.5], [45.2, 123.5], [46, 130], [45.8, 135.4], [44, 135.4], [43.2, 129]], 0],
  ['hands', [[45.2, 123], [47.4, 123], [48.6, 129], [48.8, 134.4], [47, 134.4], [46, 129]], 0],
  ['hands', [[47.4, 122.6], [49.6, 122], [51, 126.5], [51.4, 131], [49.8, 131.4], [48.6, 127]], 0],
  ['lowerBack', [[0.6, 79], [2.8, 76.5], [7.5, 85.5], [12, 90], [12, 95], [9, 101], [4, 105], [0.6, 107]], 80],
  ['core', [[13, 89.5], [17.5, 89], [18.5, 94], [19.5, 99.5], [14.5, 100.5], [11.5, 99], [13, 95]], 70],
  ['glutes', [[10, 101.5], [15, 101.5], [19.8, 100.5], [22, 107], [22, 112], [16, 107.5], [7.5, 105]], 50],
  ['glutes', [[0.6, 108.5], [6.5, 105.5], [15, 108.5], [22, 113.5], [22.5, 120], [17, 125], [8, 126], [0.8, 122]], 35],
  ['hamstrings', [[21.5, 122], [23.8, 121], [24, 129], [22.5, 139], [19.5, 146], [20, 138]], 85],
  ['hamstrings', [[1, 124], [4.5, 126.5], [6, 135], [6.5, 146], [4.5, 143], [2.5, 134]], 80],
  ['hamstrings', [[5.5, 127], [12.5, 127], [13, 137], [11, 147], [7.5, 148.5], [7, 138]], 88],
  ['hamstrings', [[13.5, 127], [20.5, 123.5], [21, 131], [19.5, 141], [18, 148], [14.5, 147], [14, 137]], 86],
  ['knees', [[6, 149.5], [11, 148.5], [15, 148.5], [19, 149], [18.5, 154], [18, 157.5], [12.5, 158], [6, 157.5], [5.5, 153]], 90],
  ['calves', [[5.5, 158.5], [11.8, 159], [12, 172], [9, 178.5], [5, 175], [3.6, 167]], 82],
  ['calves', [[12.6, 159], [18, 158], [20.8, 165], [20, 174], [16, 178.5], [13, 173]], 98],
  ['calves', [[5.5, 177.5], [9, 180], [12.3, 175.5], [16, 180], [18.5, 177.5], [16.4, 186], [15, 190], [9, 190], [7.8, 186]], 90],
  ['ankles', [[9.2, 186.5], [14.9, 186.5], [14.3, 196], [16.5, 202], [18, 206.5], [8.5, 206.5], [7.8, 202], [9.6, 196]], 0],
  ['elbows', [[30.6, 84], [34.5, 85.5], [38.8, 84], [40.8, 88], [40.4, 93.5], [36.8, 95.5], [32.8, 94.5], [31, 89]], 10],
];

const PAIRED = new Set(SECTIONS.filter((s) => s.paired).map((s) => s.id));

// The color for a step: red at 0, orange at 12, yellow at 18, green at 24, glowing blue at 48, blending in between.
const ANCHORS = [[0, 'red'], [12, 'orange'], [18, 'yellow'], [24, 'green'], [48, 'evolved']];
export function stepColors(step) {
  if (step == null) return LEVELS.unset;
  const i = Math.max(0, ANCHORS.findLastIndex(([s]) => s <= step)), [from, a] = ANCHORS[i], [to, b] = ANCHORS[i + 1] ?? ANCHORS[i];
  const t = to > from ? (step - from) / (to - from) : 0;
  return LEVELS[a].map((c, k) => mix(c, LEVELS[b][k], t));
}

const flip = (pts, side) => pts.map(([d, y]) => [MID + side * d, y]);

// Bones drawn half at a time, shown through the muscle like an X-ray.
function skeleton(view, side) {
  const p = (d, y) => [MID + side * d, y], L = (a, b, r1, r2) => limb(W, H, p(...a), p(...b), r1, r2);
  const parts = [
    L([28, 50], [35, 85], 1.5, 1.4), L([28.5, 49], [28.5, 50], 3), L([33.6, 87], [37, 87], 1.6),
    L([36.5, 90], [43.2, 110], 1.2, 1.2), L([34, 90], [40, 111], 1.1, 0.8),
    L([20, 109], [12.5, 146], 1.9, 1.6), L([15.5, 106], [20, 109], 1.8), ellipse(W, H, ...p(14.6, 105), 2.6, 2.6),
    L([9.5, 148], [15.5, 148], 1.9), L([9.3, 159], [15.6, 159], 1.8), L([12, 160], [11.4, 192], 1.7, 1.4), L([17, 161], [15, 191], 0.8, 0.9),
  ];
  let m = parts.reduce((a, b) => a.or(b));
  return m;
}
const RIBS_FRONT = [50, 55, 60, 65, 70, 75].map((y, i) => [[3, y + (i > 3 ? 2 : 0)], [10, y - 1 + (i > 3 ? 3 : 1)], [17 + Math.min(i, 3), y + 2], [21 + Math.min(i, 2) * 0.6, y + 5]]);
const RIBS_BACK = [48, 53, 58, 63, 68, 73, 78].map((y, i) => [[3, y], [9, y - 1], [15 + Math.min(i, 3), y + 2], [19 + Math.min(i, 2), y + 6]]);
function handAndFoot(view, side, canvas, on) {
  const dot = (d, y, c) => { const x = side > 0 ? MID + Math.floor(d) : MID - 1 - Math.floor(d); if (on.has(x, y)) canvas.set(x, y, c); };
  const strip = (pts) => path(pts, (d, y) => dot(d, y, BONE[3]));
  for (const [d, y] of [[40, 114], [42, 114], [44, 114], [41, 115], [43, 115]]) dot(d, y, BONE[2]);
  for (const [x1, y1, x2, y2] of [[41, 117, 41, 121], [43, 117, 43, 121], [45, 116, 46, 121], [47, 117, 48, 120],
    [41, 124, 41, 127], [44, 124, 44, 128], [46, 124, 47, 128], [48, 123, 49, 126], [41, 129, 41, 131], [44, 130, 44, 133],
    [47, 130, 47, 132], [50, 128, 50, 129], [37, 117, 36, 121], [35, 123, 35, 125]]) strip([[x1, y1], [x2, y2]]);
  if (view === 'front') {
    strip([[10, 196], [10, 200]]); strip([[12, 196], [13, 200]]); strip([[14, 196], [16, 200]]);
    for (const [d, y] of [[10, 202], [10, 204], [13, 202], [14, 204], [16, 202], [18, 204]]) dot(d, y, BONE[3]);
  } else for (let y = 199; y < 205; y++) for (let d = 10; d < 15; d++) if ((d - 12) ** 2 + (y - 202) ** 2 < 7) dot(d, y, y < 202 ? BONE[3] : BONE[2]);
}

const SKULL_FRONT = [
  '......########......', '....##oooooooo##....', '...#oooooooooooo#...', '..#oooooooooooooo#..', '.#oooooooooooooooo#.',
  '.#oooooooooooooooo#.', '.#oooooooooooooooo#.', '.#oooooooooooooooo#.', '.#+oooooooooooooo+#.', '.#++oooooooooooo++#.',
  '.#+....oooooo....+#.', '.#......oooo......#.', '.#......oooo......#.', '.#.....oo..oo.....#.', '.#oo..oo....oo..oo#.',
  '..#oooooo..oooooo#..', '...#oooooooooooo#...', '....#+oooooooo+#....', '....#+.o.oo.o.+#....', '....#oo.o..o.oo#....',
  '....#++oooooo++#....', '.....#++oooo++#.....', '......########......',
];

// Everything about a view that never changes: which shape owns each pixel, its shading, and the skin.
const views = {};
function geometry(view) {
  if (views[view]) return views[view];
  const owner = new Int16Array(W * H).fill(-1), shapes = [];
  for (const side of [-1, 1]) {
    for (const [section, pts, fiber] of view === 'front' ? FRONT : BACK) {
      const mask = blob(W, H, flip(pts, side)), id = shapes.length;
      // In the front view the person faces us, so their right side is on our left.
      const who = (view === 'front') === (side < 0) ? 'right' : 'left';
      shapes.push({ section, side: PAIRED.has(section) ? who : null, fiber: side > 0 ? fiber : 180 - fiber });
      mask.each((x, y) => { owner[y * W + x] = id; });
    }
  }
  shapes.forEach((s, id) => {
    s.mask = new Mask(W, H).map((i) => owner[i] === id);
    s.light = shade(s.mask, { round: 4, levels: 4 });
  });
  const body = new Mask(W, H).map((i) => owner[i] >= 0), base = new Canvas(W, H);
  const head = ellipse(W, H, MID, 19, 12, 15.5).or(blob(W, H, [[MID - 7, 28], [MID + 7, 28], [MID + 7, 40], [MID - 7, 40]]));
  const skin = body.or(head).grow(3).shrink(1); // a soft see-through outline around everything
  skin.each((x, y) => base.set(x, y, SKIN));
  skin.edge().each((x, y) => base.set(x, y, RIM));
  skin.shrink(1).edge().each((x, y) => base.set(x, y, RIM_IN));
  const bones = [-1, 1].map((side) => { const all = skeleton(view, side); return { all, core: all.shrink(1) }; });
  return (views[view] = { owner, shapes, body, base, bones });
}

// Draws one view. `colors(section, side)` returns a color ramp such as stepColors(5).
export function drawBody(view, colors) {
  const { owner, shapes, body, base, bones: skeletons } = geometry(view), canvas = new Canvas(W, H);
  canvas.draw(base, 0, 0);
  const rampOf = shapes.map((s) => colors(s.section, s.side));

  // Muscles.
  shapes.forEach((s, id) => {
    const { mask, light } = s, ramp = rampOf[id], a = (s.fiber * Math.PI) / 180;
    mask.each((x, y) => {
      let k = light[y * W + x];
      const across = Math.floor(Math.abs(x * Math.sin(a) - y * Math.cos(a) + 200));
      if (across % 3 === 0 && k > 0 && s.fiber !== 0) k -= 1;
      canvas.set(x, y, ramp[1 + k]);
    });
  });

  // Bones glowing through.
  for (const side of [-1, 1]) {
    const { all, core } = skeletons[side < 0 ? 0 : 1];
    all.each((x, y) => {
      if (owner[y * W + x] < 0) return;
      canvas.set(x, y, mix(canvas.get(x, y), BONE[3], core.has(x, y) ? 0.72 : 0.4));
    });
    for (const rib of view === 'front' ? RIBS_FRONT : RIBS_BACK) path(curve(flip(rib, side), false, 6), (x, y) => {
      const id = owner[y * W + x];
      if (id >= 0 && !['biceps', 'elbows'].includes(shapes[id].section)) canvas.set(x, y, mix(canvas.get(x, y), BONE[3], 0.45));
    });
  }

  // Dark lines between muscles; a full gap between different sections.
  const key = (id) => (id < 0 ? '' : shapes[id].section + shapes[id].side);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const id = owner[y * W + x]; if (id < 0) continue;
    for (const [i, j] of [[1, 0], [0, 1]]) {
      const n = (x + i < W && y + j < H) ? owner[(y + j) * W + x + i] : -1;
      if (n === id) continue;
      if (n < 0) continue;
      canvas.set(x, y, key(n) === key(id) ? rampOf[id][0] : GAP);
      break;
    }
  }

  // Bones that sit on top: skull, collarbones, breastbone, kneecaps, spine, hands and feet.
  if (view === 'front') {
    for (const side of [-1, 1]) {
      limb(W, H, [MID + side * 3, 46], [MID + side * 20, 44.6], 0.9).each((x, y) => canvas.set(x, y, BONE[3]));
      const cap = ellipse(W, H, MID + side * 12, 153, 3.4, 3.6);
      cap.grow(1).minus(cap).each((x, y) => canvas.set(x, y, colors('knees', side < 0 ? 'right' : 'left')[0]));
      const s = shade(cap, { round: 3, levels: 4 });
      cap.each((x, y) => canvas.set(x, y, BONE[1 + s[y * W + x]]));
    }
  } else {
    for (let y = 33; y < 106; y += 3) for (let x = MID - 1; x <= MID; x++) for (let j = 0; j < 2; j++)
      canvas.set(x, y + j, j === 0 ? BONE[3] : BONE[2]);
    for (let y = 35; y < 106; y += 3) for (const x of [MID - 1, MID]) canvas.set(x, y, GAP);
    for (let y = 33; y < 104; y += 3) for (const x of [MID - 2, MID + 1]) canvas.set(x, y, BONE[1]);
  }
  for (const side of [-1, 1]) handAndFoot(view, side, canvas, body);

  // Skull.
  const ox = MID - 10, oy = 7;
  if (view === 'front') SKULL_FRONT.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '#') canvas.set(ox + x, oy + y, BONE[1]);
    if (ch === '+') canvas.set(ox + x, oy + y, BONE[2]);
    if (ch === 'o') canvas.set(ox + x, oy + y, x < 9 && y < 7 && x > 3 && y > 1 ? BONE[4] : BONE[3]);
  }));
  else {
    const back = ellipse(W, H, MID, 17, 9.5, 11), s = shade(back, { round: 9, levels: 4 });
    back.each((x, y) => canvas.set(x, y, BONE[1 + s[y * W + x]]));
    back.edge().each((x, y) => canvas.set(x, y, BONE[1]));
    path(curve([[MID - 8, 20], [MID - 4, 17], [MID, 19], [MID + 4, 17], [MID + 8, 20]], false, 4), (x, y) => canvas.set(x, y, BONE[1]));
    path([[MID, 9], [MID, 18]], (x, y) => { if (y % 2) canvas.set(x, y, BONE[2]); });
  }
  return canvas;
}

// Which section is at a point? Forgiving by a few pixels, because fingers are bigger than wrists.
export function bodyHit(view, x, y, reach = 7) {
  const { owner, shapes } = geometry(view);
  let best = null, near = reach + 1;
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
    const X = Math.floor(x) + i, Y = Math.floor(y) + j, d = Math.hypot(i, j);
    if (X < 0 || Y < 0 || X >= W || Y >= H || d >= near) continue;
    const id = owner[Y * W + X];
    if (id >= 0) { best = shapes[id]; near = d; }
  }
  return best && { section: best.section, side: best.side };
}

// Where a section is in a view: its pixels, bounding box and a good spot for a marker. Null when it is not visible.
const places = new Map();
export function bodyPlace(view, section, side) {
  const key = `${view}/${section}/${side}`;
  if (places.has(key)) return places.get(key);
  const mine = geometry(view).shapes.filter((s) => s.section === section && s.side === side);
  let place = null;
  if (mine.length) {
    const pixels = mine.flatMap((s) => { const p = []; s.mask.each((x, y) => p.push([x, y])); return p; });
    const size = (s) => s.mask.d.reduce((n, v) => n + v, 0), top = mine.reduce((a, b) => (size(b) > size(a) ? b : a)), spot = [];
    top.mask.each((x, y) => spot.push([x, y]));
    const mean = (list, k) => list.reduce((n, p) => n + p[k], 0) / list.length, xs = pixels.map((p) => p[0]), ys = pixels.map((p) => p[1]);
    place = { pixels, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], marker: [Math.round(mean(spot, 0)), Math.round(mean(spot, 1))] };
    // A section in the middle of the body gets its marker on the midline, unless something else is there.
    if (!side && pixels.some(([x, y]) => Math.abs(x - MID) <= 1 && Math.abs(y - place.marker[1]) <= 1)) place.marker[0] = MID;
  }
  places.set(key, place);
  return place;
}

// The area of every section in a view, with the small gaps inside and around it closed, for drawing outlines.
const areas = {};
function area(view) {
  if (areas[view]) return areas[view];
  const { owner, shapes, base } = geometry(view), names = [...new Set(shapes.map((s) => `${s.section}/${s.side}`))];
  let label = Int16Array.from(owner, (id) => (id < 0 ? -1 : names.indexOf(`${shapes[id].section}/${shapes[id].side}`)));
  for (let k = 0; k < 2; k++) {
    const next = label.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (label[i] < 0 && base.data[i] >= 0) next[i] = Math.max(label[i - 1], label[i + 1], label[i - W], label[i + W]);
    }
    label = next;
  }
  return (areas[view] = { label, names });
}
// Straight pieces [x1, y1, x2, y2], in art pixels, that trace every section, or only one.
export function bodyOutline(view, section, side = null) {
  const { label, names } = area(view), only = section ? names.indexOf(`${section}/${side}`) : null, lines = [];
  const at = (x, y) => { const v = x < 0 || y < 0 || x >= W || y >= H ? -1 : label[y * W + x]; return only === null ? v : v === only ? 1 : 0; };
  for (let y = 0; y <= H; y++) for (let x = 0, from = -1; x <= W; x++) {
    const edge = x < W && at(x, y - 1) !== at(x, y);
    if (edge && from < 0) from = x; else if (!edge && from >= 0) { lines.push([from, y, x, y]); from = -1; }
  }
  for (let x = 0; x <= W; x++) for (let y = 0, from = -1; y <= H; y++) {
    const edge = y < H && at(x - 1, y) !== at(x, y);
    if (edge && from < 0) from = y; else if (!edge && from >= 0) { lines.push([x, from, x, y]); from = -1; }
  }
  return lines;
}
export function bodyArea(view, section, side = null) {
  const { label, names } = area(view), id = names.indexOf(`${section}/${side}`), pixels = [];
  label.forEach((v, i) => { if (v === id) pixels.push([i % W, Math.floor(i / W)]); });
  return pixels;
}
// First and last row the figure uses, so it can fill the screen exactly.
export function bodyRows(view) {
  const { base } = geometry(view), rows = [];
  base.data.forEach((c, i) => { if (c >= 0) rows.push(Math.floor(i / W)); });
  return [rows[0], rows.at(-1) + 1];
}
