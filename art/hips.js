// X-ray view of the right hip from the front: outer hip on the left, middle of the pelvis on the right.
// The pelvis never moves. The thigh bone starts slightly out of its socket and slides home during steps 19-23.
import { Canvas, paint, noise } from './pixel.js';
import { C, B, L, O, join, bone, muscle, done, W, H } from './tissue.js';
import { section } from './section.js';

const SIDE = [[45, -20], [42, -6], [33, 10], [24, 28], [17, 48], [12, 70], [9, 92], [11, 114], [16, 136], [20, 172]];
const PUFF = { 1: [36, -6], 2: [23, 8], 3: [12, 26], 4: [5, 46], 5: [4, 68] }, LOW = { 6: [1, 94], 7: [2, 116], 8: [8, 138] };
const outline = (a, b) => B([...SIDE.map(([x, y], i) => { const to = PUFF[i] ?? LOW[i], k = PUFF[i] ? a : b; return to ? [x + (to[0] - x) * k, y + (to[1] - y) * k] : [x, y]; }), [180, 172], [180, -20]]);

const WING = B([[37, 42], [35, 30], [43, 17], [58, 8], [78, 5], [97, 10], [108, 22], [112, 40], [107, 54], [98, 64], [94, 76], [90, 92], [78, 102], [62, 98], [52, 84], [52, 70], [48, 58], [42, 50]]);
const FRONT_BAR = B([[84, 74], [98, 80], [114, 87], [130, 91], [146, 90], [152, 96], [152, 114], [142, 116], [130, 108], [112, 103], [94, 100], [82, 94]]);
const LOW_LOOP = join(L([84, 96], [94, 122], 9, 8), L([94, 122], [112, 128], 8, 6.5), L([112, 128], [138, 112], 6, 6.5));
const PELVIS = join(WING, FRONT_BAR, LOW_LOOP);
const SACRUM = B([[110, 24], [126, 18], [152, 17], [170, 17], [170, 86], [152, 84], [136, 74], [122, 60], [113, 46]]);
const SPINE = B([[126, -20], [170, -20], [170, 9], [130, 9], [124, 2], [128, -8]]), DISC = B([[128, 10], [170, 10], [170, 17], [130, 17], [125, 14]]);
const SOCKET = [70, 87], HEAD = [68, 87], HEAD_R = 14, OUT = [-7, 3]; // how far the ball starts out of the socket: outward and down
const HOLLOW = O(...SOCKET, 18.5).and(join(WING, FRONT_BAR, LOW_LOOP));
const NECK = L([62, 90], [38, 104], 7.6, 9.6);
const SHAFT = B([[20, 98], [24, 87], [32, 83], [41, 88], [47, 100], [46, 112], [50, 120], [52, 128], [48, 136], [49, 172], [30, 172], [29, 142], [25, 120], [20, 109]]);

// The far end of each hip muscle follows the thigh bone.
const LONG = { a: [[116, -24], [110, 8], [100, 38], [86, 64], [70, 92], [52, 122]], b: [[138, -24], [128, 14], [114, 46], [99, 76], [80, 104], [57, 130]], tear: 0.42, tendon: 0.8, strands: 7 };
const FAN = { a: [[34, 4], [48, 40], [59, 66], [60, 92], [51, 118]], b: [[116, 4], [104, 42], [86, 66], [70, 92], [54, 121]], tear: 0.42, tendon: 0.76, strands: 11 };
const OUTER = { a: [[33, 36], [24, 56], [18, 82], [19, 108], [25, 146]], b: [[43, 46], [38, 64], [31, 84], [29, 108], [32, 146]], tear: 0.4, tendon: 0.7, strands: 6 };
const CORD = { from: [51, 62], to: [41, 108], r: 3.6 };
const INNER = [B([[128, 108], [141, 116], [128, 142], [104, 172], [70, 172], [84, 146], [108, 126]]), B([[104, 102], [122, 106], [110, 122], [82, 142], [62, 150], [54, 140], [74, 124]])];
const FRONT = B([[52, 128], [66, 124], [74, 140], [76, 172], [54, 172], [52, 146]]);

const FAN_AREA = WING.shrink(5).or(B([[48, 58], [98, 58], [92, 90], [70, 132], [44, 132], [48, 92]])); // leaves the rim of the pelvis bare

const moved = new Map();
function pulled(i, def, [dx, dy]) {
  const key = `${i}/${dx},${dy}`;
  if (!moved.has(key)) {
    const go = (pts) => pts.map(([x, y], n) => { const w = (n / (pts.length - 1)) ** 2; return [x + dx * w, y + dy * w]; });
    moved.set(key, def.a ? { ...def, a: go(def.a), b: go(def.b) } : { ...def, to: [def.to[0] + dx, def.to[1] + dy] });
  }
  return moved.get(key);
}
const seatAt = (step) => done(step, 19, 23) / 5;
const offset = (step) => [Math.round(OUT[0] * (1 - seatAt(step))), Math.round(OUT[1] * (1 - seatAt(step)) - 0.2)];
const turnOf = (x, y, cx, cy) => ((Math.atan2(y + 0.5 - cy, x + 0.5 - cx) * 180) / Math.PI + 360) % 360; // 0 right, 90 down, 180 left, 270 up

// The socket lining: rough scraps at first, then a smooth rim that grows around it from the top.
function lining(canvas, grown) {
  const [cx, cy] = SOCKET, ring = O(cx, cy, 18.6).minus(O(cx, cy, 14.6));
  const smooth = ring.map((i) => { if (!ring.d[i]) return false; const t = turnOf(i % W, Math.floor(i / W), cx, cy), along = (((t - 235) + 360) % 360) / 250; return along <= grown && grown > 0; });
  ring.minus(smooth).each((x, y) => { const t = turnOf(x, y, cx, cy); if (t > 125 && t < 235) return; const n = noise(x >> 1, y >> 1, 21); if (n > 0.6) canvas.set(x, y, n > 0.85 ? C.torn[2] : C.cartilage[1]); });
  paint(canvas, smooth, C.cartilage, { round: 2.6 });
}
const WORN = [2, 4, 1.5, 4.5, 3, 1.5, 5, 3, 4.5, 2, 3.5, 1]; // how ragged the ball is on the side that faces the socket
function wear(canvas, [dx, dy], healed) {
  const cx = HEAD[0] + dx, cy = HEAD[1] + dy;
  O(cx, cy, HEAD_R).each((x, y) => {
    const t = (turnOf(x, y, cx, cy) + 90) % 360, i = Math.floor((t / 200) * WORN.length); // from the top, around the right side
    if (!(i >= 0 && i < WORN.length)) return;
    const edge = HEAD_R - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - WORN[i] * (1 - healed);
    if (edge < 0) canvas.set(x, y, C.bone[0]); else if (edge < 1.6 && WORN[i] * (1 - healed) > 0.5) canvas.set(x, y, C.bone[1]);
  });
}

const def = {
  id: 'hips', outline,
  sore: [
    { kind: 'heat', x: 34, y: 96, r: 21 }, { kind: 'bruise', x: 26, y: 130, rx: 13, ry: 18 }, { kind: 'heat', x: 100, y: 62, r: 21 },
    { kind: 'bruise', x: 86, y: 134, rx: 18, ry: 14 }, { kind: 'swell', x: 24, y: 48, r: 22 }, { kind: 'swell', x: 12, y: 106, r: 22 },
  ],
  torn: [LONG, FAN, OUTER, CORD], late: [],
  hot: (x, y, a, b) => (x < 70 && y < 74 ? a : b && x < 70 && y < 142),
  focus(step) { // 19 to 23: the ball slides home while the smooth rim grows
    const a = ((235 + 250 * ((step - 18.5) / 5)) * Math.PI) / 180;
    return { kind: 'move', points: [[SOCKET[0] + 17 * Math.cos(a), SOCKET[1] + 17 * Math.sin(a)], HEAD, [36, 100]] };
  },
  paint(c, k) {
    const at = offset(k.step), seat = seatAt(k.step);
    k.calm('inner', (s, colors) => { muscle(s, FRONT, { angle: 88, colors, round: 5 }); INNER.forEach((m, i) => muscle(s, m, { angle: i ? 148 : 128, colors, round: 6 })); });
    k.still('pelvis', (s) => {
      bone(s, SPINE, 6); paint(s, DISC, C.cartilage, { round: 3 }); bone(s, SACRUM, 8);
      for (const [x, y] of [[132, 36], [136, 51], [141, 65]]) { O(x, y, 3.4, 2.4).each((i, j) => s.set(i, j, C.bone[1])); O(x, y - 0.4, 2.4, 1.5).each((i, j) => s.set(i, j, C.bone[0])); }
      bone(s, LOW_LOOP, 5); bone(s, FRONT_BAR, 6); bone(s, WING, 11);
      paint(s, B([[147, 92], [156, 92], [156, 116], [146, 116]]), C.cartilage, { round: 3 }); // soft pad where the two halves meet
      HOLLOW.each((x, y) => s.set(x, y, C.bone[0]));
    });
    lining(c, seat);
    k.still('thigh', (s) => { bone(s, join(NECK, SHAFT), 7); bone(s, O(...HEAD, HEAD_R), 11); }, at);
    if (seat < 1) wear(c, at, seat);
    const from = new Canvas(W, H); from.data.set(c.data);
    const bones = (i) => ({ see: 0.5, bones: `see${at}`, from, moved: pulled(i, def.torn[i], at), at: `${at}` });
    k.once(`see${at}`, (s) => { s.draw(k.once('pelvis', () => {}), 0, 0); s.draw(k.once('thigh', () => {}), ...at); });
    k.tear(1, { ...bones(1), inside: FAN_AREA }); k.tear(0, { ...bones(0), see: 0.42 });
    k.tear(2, { ...bones(2), see: 0.2 }); k.tear(3, { moved: pulled(3, CORD, at), at: `${at}` });
  },
  muscles(c, m) {
    m.flesh(B([[60, -20], [150, -20], [150, 60], [120, 84], [92, 70], [60, 40], [44, 20]]), 74, m.deep);
    m.bone(B([[36, 44], [34, 31], [42, 17], [58, 8], [60, 13], [47, 21], [41, 32], [42, 43]]), 3);
    m.flesh(B([[44, 24], [56, 14], [80, 12], [102, 20], [104, 44], [88, 66], [72, 88], [58, 88], [54, 66], [46, 46]]), 62);
    m.flesh(B([[116, -24], [110, 8], [100, 38], [86, 64], [70, 92], [64, 112], [78, 106], [99, 76], [114, 46], [128, 14], [138, -24]]), 118);
    m.flesh(B([[126, 100], [142, 114], [150, 130], [134, 172], [98, 172], [84, 150], [72, 122], [84, 104], [104, 98]]), 122);
    m.flesh(B([[104, 98], [128, 102], [112, 120], [84, 138], [66, 146], [62, 128], [78, 108]]), 146);
    m.bone(B([[118, 92], [134, 94], [152, 92], [152, 112], [140, 112], [126, 104]]), 5);
    m.flesh(B([[46, 66], [55, 78], [66, 104], [74, 136], [78, 172], [44, 172], [38, 132], [38, 96]]), 84);
    m.flesh(B([[33, 38], [22, 60], [14, 88], [13, 114], [18, 146], [30, 172], [40, 172], [34, 138], [34, 104], [41, 70], [46, 52]]), 94);
    m.flesh(B([[36, 40], [44, 46], [62, 76], [86, 112], [106, 150], [112, 172], [100, 172], [92, 150], [72, 114], [50, 78]]), 58);
    m.tendon([[37, 42], [66, 66], [100, 86], [130, 96]], 1.6, 4, m.pale); // the fold of the groin
  },
};
export const { draw, focus, surface } = section(def);
export const shapes = { skin: () => outline(0, 0), WING, FRONT_BAR, LOW_LOOP, SACRUM, SPINE, DISC, SOCKET, HEAD, HEAD_R, HOLLOW, NECK, SHAFT, LONG, FAN, OUTER, CORD, INNER, FRONT, FAN_AREA, lining: (c) => lining(c, 1) };
