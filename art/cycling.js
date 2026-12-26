// Cycling: a two-wheeler that grows from a moped to a machine from the future. Seen from the side, heading right.
//   draw(level, { t, tank, parts }) with level 1 to 24, t = 0 to 1 through a loop of idle movement
//   tank 0 to 3 grows with distance, parts 0 to 3 (suspension) with climbing
import { Canvas, line, path, ramp, hex, mix, noise } from './pixel.js';
import { W, H, BG, C, B, L, O, join, amount, done } from './tissue.js';
import { stars } from './extras.js';
import { M, poly, put, ring, tubeAlong, stroke, glowLine, halo, sparkle, bolt, wheel } from './kit.js';

const GROUND = 138;

function road(c, stage) {
  for (let y = GROUND; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, y === GROUND ? C.rim : (x + y * 2) % 7 === 0 ? hex('#1c3157') : hex('#13233f'));
  const far = hex('#111f3a'), edge = hex('#1b3054');
  if (stage === 1) for (const [x, w, h] of [[4, 22, 40], [34, 16, 28], [92, 24, 34], [124, 20, 46]]) { // a quiet street
    for (let y = GROUND - h; y < GROUND; y++) for (let i = 0; i < w; i++) c.set(x + i, y, far);
    for (let i = -2; i < w + 2; i++) c.set(x + i, GROUND - h, edge);
    for (let y = GROUND - h + 6; y < GROUND - 8; y += 9) for (let i = 4; i < w - 4; i += 7) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) c.set(x + i + a, y + b, edge);
  } else if (stage === 2) { // hills
    for (let x = 0; x < W; x++) { const h = 26 + Math.sin(x / 19) * 9 + Math.sin(x / 7.3) * 2; for (let y = GROUND - h; y < GROUND; y++) c.set(x, y, y < GROUND - h + 1 ? edge : far); }
  } else if (stage === 3) { // race track: striped kerb and grandstand
    for (let y = 70; y < GROUND; y += 7) for (let x = 0; x < W; x++) { c.set(x, y, edge); if (noise(x >> 1, y, 3) > 0.55) { c.set(x, y - 2, hex('#22406f')); c.set(x, y - 3, hex('#22406f')); } }
    for (let x = 0; x < W; x++) for (let y = 0; y < 4; y++) c.set(x, GROUND + y, Math.floor(x / 9) % 2 ? hex('#b32638') : hex('#cdd8e4'));
  } else { // city of the future
    for (const [x, w, h] of [[2, 14, 84], [18, 20, 60], [42, 12, 100], [58, 22, 70], [84, 14, 92], [102, 18, 64], [124, 20, 88]]) for (let y = GROUND - h; y < GROUND; y++) for (let i = 0; i < w; i++) c.set(x + i, y, i === 0 || y === Math.ceil(GROUND - h) ? edge : (y % 6 === 2 && i % 4 === 2 && noise(x + i, y, 5) > 0.45) ? C.cyan[0] : far);
    for (let x = 0; x < W; x++) if (Math.floor(x / 14) % 2) { c.set(x, GROUND + 7, C.cyan[1]); c.set(x, GROUND + 8, C.cyan[0]); }
  }
  for (let x = 14; x < 134; x++) for (let y = 0; y < 3; y++) if ((x + y) % 2 || y === 0) c.blend(x, GROUND + 1 + y, 0x000000, 0.45); // shadow
}

function moped(c, n, spin) { // n = 1 to 6
  const paintJob = n >= 6 ? M.mint : M.rust, metal = n >= 2 ? M.steel : M.rust;
  for (const x of [35, 112]) wheel(c, x, 121, 16.5, { tire: 4, spokes: 12, rim: n >= 2 ? M.chrome : M.rust, spin });
  put(c, L([100, 74], [112, 121], 1.9), metal, 2); put(c, L([97, 74], [109, 121], 1.2), metal, 2);
  tubeAlong(c, [[52, 119], [40, 125], [18, 126]], 2.2, n >= 2 ? M.chrome : M.rust);
  put(c, O(54, 117, 7.5), M.steel, 5); for (let y = 112; y < 123; y += 2) line(48, y, 60, y, (x, yy) => c.blend(x, yy, M.steel[0], 0.6));
  put(c, B([[25, 100], [30, 91], [52, 88], [64, 94], [68, 106], [62, 113], [40, 111], [28, 109]]), paintJob, 7); // rear body
  put(c, B([[60, 107], [84, 107], [90, 111], [84, 115], [60, 114]]), paintJob, 3); // footboard
  put(c, B([[95, 73], [101, 73], [98, 92], [91, 112], [84, 113], [89, 96]]), paintJob, 4); // leg shield
  put(c, B([[96, 105], [104, 101], [116, 102], [126, 109], [128, 116], [122, 112], [112, 107], [102, 109]]), paintJob, 3); // front guard
  if (n >= 6) { stroke(c, [[32, 97], [50, 94], [60, 98]], M.cream[4]); stroke(c, [[94, 84], [90, 98]], M.cream[4]); }
  if (n >= 4) { put(c, B([[29, 84], [44, 81], [59, 84], [62, 89], [46, 91], [28, 90]]), M.brown, 4); stroke(c, [[33, 86], [57, 87]], M.brown[4]); }
  put(c, L([99, 74], [96, 63], 1.6), metal, 2); put(c, L([97, 63], [88, 60], 1.4), M.rubber, 2);
  if (n >= 3) { put(c, O(106, 73, 5), M.chrome, 4); O(108, 73, 3).each((x, y) => c.set(x, y, M.yellow[3])); halo(c, 116, 74, 11, M.yellow[3], 0.28); }
  if (n >= 5) { const b = poly([[104, 52], [126, 52], [123, 66], [107, 66]]); put(c, b, M.brown, 4); b.each((x, y) => { if (x % 4 === 0 || y % 4 === 0) c.blend(x, y, M.brown[4], 0.65); }); }
  if (n >= 3) { put(c, L([95, 62], [91, 52], 0.7), M.chrome, 2); put(c, O(90, 50, 3), M.chrome, 3); }
  put(c, O(25, 98, 2), M.red, 2);
  if (n < 6) for (const [x, y] of [[40, 100], [52, 104], [92, 90], [72, 110]]) { c.blend(x, y, M.rust[4], 0.7); c.blend(x + 1, y + 1, M.rust[0], 0.6); }
}

// Extra fuel at the back, bigger with distance. at = where its front end sits.
function fuel(c, [x, y], size, colors) {
  if (!size) return;
  const len = [0, 9, 14, 20][size], r = [0, 3.6, 4.6, 5.6][size];
  put(c, L([x, y + r], [x + 9, y + r + 5], 1), M.steel, 2); put(c, L([x, y], [x - len, y], r), colors, r); for (const f of [0.25, 0.75]) line(x - len * f, y - r, x - len * f, y + r, (px, py) => { c.set(px, py, M.steel[0]); c.set(px + 1, py, M.steel[4]); });
  put(c, O(x - len * 0.5, y - r - 1, 1.8, 1.4), M.yellow, 2);
}
// Climbing suspension: a thick coil spring from the frame to the back wheel.
function spring(c, a, b, size) {
  if (!size) return;
  const colors = [null, M.steel, M.yellow, C.cyan][size], r = 2.4 + size * 0.7, n = 6 + size, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  if (size === 3) halo(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 13, C.cyan[2], 0.45);
  put(c, L(a, b, 1.4), M.black, 2);
  for (let i = 0; i <= n; i++) { const f = i / n, x = a[0] + dx * f, y = a[1] + dy * f; put(c, L([x - nx * r, y - ny * r], [x + nx * r + dx / len, y + ny * r + dy / len], 0.9), colors, 2); }
}

function street(c, n, spin) {
  const chrome = n >= 3 ? M.chrome : M.steel;
  for (const x of [32, 116]) wheel(c, x, 116, 21.5, { tire: 5.5, spokes: 16, rim: chrome, spin, disc: n >= 4 });
  put(c, L([70, 109], [32, 116], 2.4), M.steel, 3); // swing arm
  put(c, L([52, 82], [40, 108], 2), M.yellow, 2); for (let k = 0; k < 7; k++) line(47 - k * 1.4, 88 + k * 3, 52 - k * 1.4, 90 + k * 3, (x, y) => c.set(x, y, M.chrome[3])); // shock
  put(c, L([98, 66], [115, 116], 2.4), chrome, 3); put(c, L([102, 66], [119, 116], 1.6), M.steel, 2);
  tubeAlong(c, [[84, 101], [88, 114], [76, 124], [46, 125], [14, 118]], 3, chrome);
  put(c, L([38, 124], [12, 117], 4), chrome, 4);
  tubeAlong(c, [[98, 70], [92, 92], [86, 118], [62, 120], [58, 96], [62, 80]], 1.8, M.black); // cradle frame
  put(c, B([[60, 104], [66, 99], [84, 100], [90, 108], [84, 118], [66, 118]]), M.steel, 6); put(c, O(71, 110, 5.5), chrome, 4);
  put(c, poly([[66, 84], [84, 82], [88, 101], [68, 102]]), M.steel, 4); for (let y = 85; y < 101; y += 3) line(65, y, 88, y - 1, (x, yy) => { c.set(x, yy, M.steel[0]); c.set(x, yy + 1, M.steel[4]); });
  put(c, B([[56, 80], [58, 70], [70, 62], [86, 62], [97, 70], [98, 78], [88, 83], [66, 84]]), n >= 2 ? M.red : M.black, 9); // tank
  if (n >= 5) { for (let k = 0; k < 5; k++) stroke(c, [[59, 75 + k], [72, 68 + k], [89, 68 + k], [95, 71 + k]], M.cream[k === 4 ? 2 : k ? 3 : 4]); for (let k = 0; k < 2; k++) stroke(c, [[102, 95 + k], [112, 92 + k], [126, 96 + k]], M.cream[4 - k]); }
  put(c, B([[20, 71], [30, 68], [44, 70], [58, 76], [60, 83], [44, 83], [30, 79], [20, 76]]), M.black, 5); for (let x = 26; x < 56; x += 5) line(x, 71 + (x - 26) * 0.18, x + 2, 78, (px, py) => c.blend(px, py, M.black[4], 0.35));
  put(c, B([[14, 80], [22, 76], [30, 80], [26, 84]]), n >= 2 ? M.red : M.black, 3); put(c, O(15, 78, 2.6), M.red, 2);
  put(c, B([[94, 98], [104, 91], [120, 91], [134, 101], [136, 108], [126, 99], [112, 95], [100, 101]]), n >= 2 ? M.red : M.black, 3);
  put(c, O(107, 71, 7), chrome, 5); O(110, 71, 4.4).each((x, y) => c.set(x, y, y < 71 ? M.yellow[4] : M.yellow[3])); halo(c, 121, 72, 16, M.yellow[3], 0.3);
  put(c, L([99, 66], [92, 57], 1.4), chrome, 2); put(c, L([92, 57], [84, 57], 1.8), M.rubber, 2);
  if (n >= 6) { put(c, L([94, 58], [97, 47], 0.7), chrome, 2); put(c, O(98, 45, 3.6), chrome, 3); put(c, O(101, 60, 3), chrome, 3); c.set(101, 60, M.red[3]); }
}

function superbike(c, n, spin) {
  const main = M.blue, trim = M.white;
  for (const x of [31, 117]) { wheel(c, x, 115, 22.5, { tire: 7.5, spokes: 5, rim: n >= 4 ? M.yellow : M.steel, spin, disc: true }); }
  put(c, L([72, 106], [31, 115], 3.6), C.titan, 4); put(c, L([102, 74], [116, 115], 3), n >= 4 ? M.yellow : M.steel, 3);
  put(c, B([[60, 92], [84, 88], [96, 104], [88, 122], [64, 122], [56, 108]]), M.black, 6);
  put(c, B([[16, 60], [30, 60], [50, 68], [62, 80], [54, 88], [40, 80], [22, 68]]), main, 5); // tail
  put(c, L([24, 72], [44, 82], 3.4), C.titan, 4); c.set(21, 71, M.black[0]); O(22, 71, 2).each((x, y) => c.set(x, y, M.black[0])); // exhaust under the tail
  put(c, B([[36, 64], [48, 66], [60, 74], [60, 79], [46, 74], [36, 69]]), M.black, 3); // seat
  put(c, B([[56, 80], [60, 68], [72, 60], [88, 60], [98, 70], [96, 80], [80, 86], [64, 86]]), main, 9); // tank
  put(c, poly([[88, 64], [102, 60], [118, 66], [132, 82], [128, 90], [114, 94], [106, 108], [92, 126], [66, 127], [60, 118], [74, 108], [82, 92], [84, 76]]), main, 9); // fairing
  if (n >= 2) put(c, poly([[100, 70], [124, 80], [112, 88], [96, 104], [78, 124], [66, 124], [88, 100], [96, 84]]), trim, 5, { outline: false });
  if (n >= 2) for (const k of [0, 1]) stroke(c, [[96 - k, 72], [92 - k, 86], [82 - k, 102], [62 - k, 122]], M.red[2 + k]);
  if (n >= 3) { put(c, O(73, 103, 6.8), M.yellow, 6); for (const k of [0, 1]) stroke(c, [[70, 100 + k], [76, 100 + k]], M.black[0]); for (const k of [0, 1]) stroke(c, [[75 + k, 101], [72 + k, 107]], M.black[0]); } // race number
  const glass = poly([[92, 62], [104, 50], [114, 58], [118, 66], [104, 62]]); glass.grow(1).minus(glass).each((x, y) => c.set(x, y, C.cyan[0])); glass.each((x, y) => c.set(x, y, (x - y + 200) % 17 < 3 ? C.cyan[3] : mix(C.flesh, C.cyan[2], 0.45)));
  const lamp = poly([[116, 74], [128, 80], [126, 84], [114, 79]]); put(c, lamp, n >= 6 ? M.yellow : M.black, 2); if (n >= 6) halo(c, 138, 84, 17, M.yellow[3], 0.4);
  put(c, B([[96, 98], [106, 88], [122, 89], [138, 100], [140, 108], [128, 98], [112, 94]]), main, 3);
  put(c, L([98, 66], [90, 62], 1.8), M.rubber, 2);
  if (n >= 5) { for (let k = 0; k < 3; k++) stroke(c, [[70 + k * 4, 122], [76 + k * 4, 112]], M.black[0]); put(c, poly([[108, 92], [126, 93], [129, 97], [112, 98]]), M.red, 2); put(c, poly([[104, 82], [120, 84], [122, 88], [106, 88]]), M.red, 2); }
  if (n >= 6) { for (const [x, y] of [[30, 63], [66, 66], [122, 86]]) sparkle(c, x, y); }
}

function future(c, n, t) {
  const spin = t;
  for (const x of [29, 119]) { // rings with no hub, lit from inside
    if (n >= 2) halo(c, x, 113, 29, C.cyan[1], 0.4);
    put(c, ring(x, 113, 24, 7), M.black, 4);
    ring(x, 113, 16.6, 1.8).each((px, py) => c.set(px, py, n >= 2 ? C.cyan[3] : M.black[3])); if (n >= 2) ring(x, 113, 24, 1.2).each((px, py) => c.set(px, py, (Math.floor((Math.atan2(py - 113, px - x) / Math.PI / 2 + spin) * 24) % 2) ? C.cyan[2] : M.black[3]));
    for (let k = 0; k < 6; k++) { const a = (k / 6 + spin) * Math.PI * 2; put(c, L([x + Math.cos(a) * 19, 113 + Math.sin(a) * 19], [x + Math.cos(a) * 21, 113 + Math.sin(a) * 21], 1.2), C.titan, 2); }
  }
  put(c, B([[36, 96], [58, 92], [72, 100], [64, 112], [42, 118], [30, 124], [28, 118], [40, 108]]), C.armor, 5); // rear arm
  put(c, B([[104, 82], [118, 88], [126, 100], [124, 116], [118, 118], [114, 102], [102, 94]]), C.armor, 5); // front arm
  put(c, B([[8, 76], [26, 72], [48, 74], [66, 66], [86, 58], [104, 58], [122, 68], [138, 84], [128, 90], [108, 88], [98, 104], [80, 116], [56, 114], [44, 98], [24, 86]]), C.armor, 11);
  if (n >= 3) { put(c, poly([[62, 72], [86, 62], [104, 62], [118, 72], [98, 78], [78, 84]]), C.titan, 6); put(c, poly([[14, 76], [40, 76], [52, 84], [36, 88], [22, 83]]), C.titan, 5); put(c, poly([[60, 100], [84, 94], [94, 100], [80, 112], [60, 110]]), C.titan, 5); }
  const canopy = B([[80, 60], [92, 50], [106, 52], [116, 64], [104, 66], [90, 66]]); canopy.grow(1).minus(canopy).each((x, y) => c.set(x, y, C.cyan[0])); canopy.each((x, y) => c.set(x, y, (x - y + 200) % 19 < 3 ? C.cyan[3] : mix(C.armor[0], C.cyan[1], 0.6)));
  if (n >= 4) { glowLine(c, [[10, 78], [42, 80], [60, 88], [92, 84], [110, 80], [136, 84]]); glowLine(c, [[46, 100], [62, 114], [80, 115], [98, 103], [108, 89]]); }
  if (n >= 5) halo(c, 72, 98, 15, C.cyan[2], 0.55); put(c, O(72, 98, 7), C.titan, 4); O(72, 98, 4.6).each((x, y) => c.set(x, y, n >= 5 ? C.cyan[Math.hypot(x + 0.5 - 72, y + 0.5 - 98) < 2.2 ? 4 : 2] : M.black[1]));
  const lamp = poly([[124, 76], [139, 84], [128, 86]]); lamp.each((x, y) => c.set(x, y, n >= 4 ? C.cyan[4] : M.steel[3])); if (n >= 6) halo(c, 143, 84, 18, C.cyan[3], 0.5);
  if (n >= 6) for (let k = 0; k < 7; k++) { const y = 74 + k * 1.6, len = 8 + noise(k, 1, Math.floor(t * 12)) * 12; line(9, y, 9 - len, y, (x, yy, f) => c.blend(x, yy, k % 2 ? C.cyan[3] : C.cyan[2], 0.9 - f * 0.8)); } // exhaust streaks
  if (n >= 6) for (let x = 40; x < 110; x++) if ((x + 1) % 3) c.blend(x, 128 + (x % 2), C.cyan[2], 0.35);
  for (const [x, y] of [[88, 66], [30, 79], [68, 106]]) bolt(c, x, y);
}

export function draw(level, { t = 0, tank = 0, parts = 0, extra = 0 } = {}) {
  const c = new Canvas(W, H); c.data.fill(BG);
  const stage = Math.max(1, Math.ceil(level / 6)), n = level <= 0 ? 1 : level - (stage - 1) * 6;
  road(c, stage); stars(c, extra, t);
  [moped, street, superbike, future][stage - 1](c, n, t);
  fuel(c, [[28, 78], [22, 62], [18, 52], [20, 66]][stage - 1], tank, [M.mint, M.red, M.blue, C.titan][stage - 1]);
  spring(c, ...[[[38, 100], [36, 118]], [[52, 84], [38, 112]], [[56, 90], [40, 110]], [[50, 92], [36, 108]]][stage - 1], parts);
  return c;
}
