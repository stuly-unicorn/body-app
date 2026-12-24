// The right knee from the outer side, slightly bent, front of the body to the right, in fine detail. Same anatomy as ../knees.js, twice as fine.
import { FW, FH, P, C, Canvas, FILM, INK, TAU, up, B, L, O, T, join, slab, lerp, mix, clamp, turn, wave, noise, soft, tone, between, shades, sheet, stamp, clipped, track, relief, solid, bone, cartilage, muscle, band, vessel, flow, spark, glint, halo, sphere, rod, plate, armor, screw, cable, carbon, spring, gear, reactor, coolant, energy, jet, section } from './kit.js';

// ---- anatomy ------------------------------------------------------------------------------

// Down the back of the leg, then up the front. Swollen points are listed by index.
const LEG = [[12, -24], [15, 0], [20, 22], [27, 44], [33, 62], [35, 78], [29, 94], [21, 110], [14, 128], [11, 148], [8, 178],
  [68, 178], [79, 152], [89, 133], [99, 117], [106, 102], [114.5, 87], [120, 73], [122.5, 59], [120, 44], [112, 29], [106, 12], [101, -6], [97, -24]];
const FRONT = { 14: [107, 121], 15: [119, 107], 16: [130, 92], 17: [137, 75], 18: [138, 56], 19: [132, 38], 20: [118, 24] }, BACK = { 3: [23, 42], 4: [21, 60], 5: [18, 79], 6: [13, 97], 7: [12, 113] };
const skin = (a, b) => B(up(LEG.map(([x, y], i) => { const to = FRONT[i] ?? BACK[i], k = FRONT[i] ? a : b; return to ? [lerp(x, to[0], k), lerp(y, to[1], k)] : [x, y]; })));

const Z = (points) => B(up(points)), S = (a, b, r1, r2) => L([a[0] * 2, a[1] * 2], [b[0] * 2, b[1] * 2], r1 * 2, r2 * 2);
const FEMUR = join(S([57, -14], [68, 34], 9.2, 9.2), Z([[58, 17], [65, 14], [71, 17], [76.8, 26], [82, 33.6], [89.6, 40.4], [96.4, 48], [100, 57], [98.6, 67], [93, 74.6], [84, 79.4], [73, 79.6], [61, 77], [52.4, 71.4], [48.6, 63], [49, 54.6], [53, 47], [56.4, 38], [57.6, 27]]));
const TIBIA = join(S([70, 122], [56, 170], 9.6, 8.8), Z([[51, 91.5], [61, 90], [74, 91], [86, 92.5], [96, 94.5], [96.5, 99.5], [92.5, 105], [92.5, 110], [95.5, 114], [94, 119.5], [87.5, 124.5], [81, 133], [64, 132], [61, 120], [56, 110], [51, 101]]), Z([[58, 97], [64, 91.6], [68, 89], [71, 89.8], [74, 88.6], [78, 91.8], [84, 97], [71, 100]])); // with the two little peaks between the joint surfaces
const FIBULA = join(S([48, 116], [31, 170], 3.8, 3.6), Z([[46, 102], [50.5, 98.6], [56, 102.5], [57.5, 110], [54, 118], [50, 125], [43.5, 123], [42, 112]]));
const WINDOW = Z([[63, 86], [62, 69], [66.5, 57], [77, 51], [87.5, 53.5], [92.5, 63], [91, 76], [84, 88]]).and(FEMUR.shrink(8)); // where the thigh bone is see-through
const LINING = [slab(FEMUR.grow(4).minus(FEMUR), (x, y) => y > 90 && (y > 134 || x > 160)), slab(TIBIA.grow(3).minus(TIBIA), (x, y) => y < 190 && (x < 128 || x > 156))]; // smooth cartilage on both bones
const PAD = Z([[48, 80], [50, 75], [58, 76], [76, 80], [92, 76], [98.5, 73], [102, 80], [101, 90], [96, 93.5], [76, 95], [54, 93], [48, 88]]).minus(FEMUR.grow(5)).minus(TIBIA.grow(4)); // the meniscus, a rubbery cushion: thick at both ends, thin in the middle
const FATTY = shades('#33240f', '#80602c', '#b89048', '#e0c078', '#f4e0a8', '#fff6d8');
const GRAIN = [[[56, 10], [59, 34], [54, 58]], [[61, 10], [65, 36], [59, 52]], [[66, 14], [70, 34], [80, 46], [95, 56]], [[72, 28], [84, 43], [96, 62]], [[52, 54], [56, 68], [68, 77]], [[95, 58], [93, 70], [82, 77]],
  [[55, 95], [61, 108], [66, 124], [60, 146]], [[60, 93], [66, 108], [69, 126]], [[92, 97], [85, 108], [77, 124], [69, 146]], [[84, 95], [80, 108], [74, 124]]].map((p) => track(up(p))); // fine beams inside the bones that carry the load
const SCARS = [[[53, 48], [63, 45], [76, 44], [88, 46]], [[54, 103], [66, 105], [80, 105.5], [91, 104]]].map((p) => track(up(p))); // where the bones once grew

const HAM = { a: up([[24, -14], [27, 12], [33, 38], [38, 64], [45, 101]]), b: up([[42, -14], [45, 12], [46, 36], [43.5, 64], [50.5, 101]]), tendon: 0.62, strands: 5 };
const HAM_IN = { a: up([[13.5, -14], [18, 10], [25.6, 34], [33, 56], [37, 78], [34, 98]]), b: up([[23, -14], [26, 10], [32.4, 34], [37.4, 56], [40, 78], [38, 100]]), tendon: 0.62, strands: 3 };
const CALF = { a: up([[50, 58], [37, 82], [24, 106], [16.5, 128], [13, 150], [10, 174]]), b: up([[56, 66], [48, 90], [40, 112], [33, 132], [26, 154], [21, 174]]), root: 0.1, strands: 5 };
const SOLEUS = { a: up([[43, 113], [36, 132], [29, 153], [24, 174]]), b: up([[47, 118], [42, 135], [36, 153], [31, 174]]), strands: 3 };
const SHIN = { a: up([[88.5, 124], [81, 137], [73.5, 154], [67, 174]]), b: up([[94.5, 121], [87, 135], [79, 153], [71, 174]]), root: 0.12, strands: 2 };
const ARTERY = track(up([[46, -4], [49, 14], [51.6, 30], [48.6, 44], [46, 58], [46.4, 74], [49, 90], [51, 104], [53, 122], [50.5, 138], [44, 158]])), VEIN = track(up([[43.4, -4], [46.4, 14], [48.6, 30], [45.6, 44], [43.2, 58], [43.6, 74], [46, 90], [48, 104], [50.4, 122], [47.6, 138], [41, 158]]));
const TWIG = track(up([[49, 43], [57, 41], [70, 38], [84, 41], [96, 45], [101, 50]])), NERVE = track(up([[49, -4], [51.6, 14], [53.6, 30], [51, 40], [47, 52], [43, 70], [41.4, 88], [41, 102], [44, 114], [51, 119.6], [56, 126], [56.4, 138], [51, 158]])); // the nerve winds around the neck of the thin leg bone
const FAT = Z([[102, 69], [105.5, 74], [103, 86], [97, 102], [92.5, 106], [94, 97], [98, 92], [101, 82]]), POUCH = T(up([[101, 53], [98, 45], [92, 36], [88, 28]]), (s) => 6.4 - 4 * s);

// The kneecap, around its own middle. off 1 = slid up and out of its groove, 0 = home. The big front muscles hold on to it, so they move with it.
const PATELLA = [[-7, -11], [-1, -14], [5, -11.5], [8, -3], [6.5, 6], [1.5, 13.5], [-3.5, 10], [-7, 1]];
const seat = (off) => { const a = off * 0.34, cx = 109 + 2.6 * off, cy = 60 - 11 * off; return ([x, y]) => [(cx + x * Math.cos(a) - y * Math.sin(a)) * 2, (cy + x * Math.sin(a) + y * Math.cos(a)) * 2]; };
const parts = new Map();
function front(off) {
  const key = off.toFixed(3); if (parts.has(key)) return parts.get(key); const at = seat(off), cap = B(PATELLA.map(at)), dip = off * 2;
  const made = {
    at, cap, back: cap.grow(4).minus(cap).and(B([[-14, -9], [-5, -9], [-5, 0], [-5, 9], [-14, 9]].map(at))),
    side: { a: [...up([[72, -14], [77, 8], [86, 26 - dip]]), at([-6, -10.5])], b: [...up([[86.5, -14], [91.5, 8], [99, 27 - dip]]), at([-0.8, -12.8])], tendon: 0.74, strands: 4 },
    long: { a: [...up([[88, -14], [93.5, 8], [101, 26 - dip]]), at([-0.6, -12.8])], b: [...up([[96, -14], [102, 8], [109, 27 - dip]]), at([5.2, -10.8])], tendon: 0.72, strands: 3 },
    cord: [at([0.4, 11.5]), ...up([[lerp(102.6, 104, off), 90]]), [186, 231]],
  };
  if (parts.size > 8) parts.clear(); parts.set(key, made); return made;
}
const HOME = front(0), AWAY = front(1);

// Healed one at a time during steps 7 to 18, rebuilt as cables during steps 38 to 40.
const LIGAMENTS = [
  { at: up([[60.5, 56], [58, 80], [53.5, 106]]), r: 5 }, // outer side
  { at: up([[72, 57], [82, 75], [91.5, 93.5]]), r: 5 }, // front cross
  { at: up([[85, 58], [73, 75], [61, 92]]), r: 5 }, // back cross
  { at: AWAY.cord, r: 6 }, // from the kneecap down to the shin
];
const SORE = [
  { kind: 'heat', x: 222, y: 184, r: 40 }, { kind: 'bruise', x: 72, y: 92, rx: 30, ry: 36 }, { kind: 'heat', x: 68, y: 188, r: 40 },
  { kind: 'bruise', x: 198, y: 68, rx: 32, ry: 28 }, { kind: 'swell', x: 244, y: 124, r: 48 }, { kind: 'swell', x: 62, y: 156, r: 46 },
];
const WRAPS = [[[8, 13], [114, -4], 24], [[8, 20], [116, 3], 24], [[10, 27], [118, 10], 23], [[8, 122], [108, 142], 23], [[6, 129], [104, 149], 24], [[4, 136], [100, 156], 24]].map(([a, b, off]) => [...up([a, b]), off]);

// The meniscus. open 1 = split in two with the front half pushed out, 0 = closed. sick 1 = raw and red, 0 = clean.
const RAW = P.cartilage.map((v, i) => mix(v, P.torn[Math.min(9, 3 + (i >> 1))], 0.55)), cutAt = (y) => 157 + (noise(y >> 2, 3, 5) - 0.5) * 10;
const moved = (m, dx) => (dx ? m.map((i) => i % FW >= dx && m.d[i - dx]) : m);
function cushion(c, open, sick, colors = P.cartilage) {
  const tones = between(colors, RAW, sick), push = Math.round(open * 9), rear = open * 5;
  for (const m of open > 0 ? [slab(PAD, (x, y) => x < cutAt(y) - rear), moved(slab(PAD, (x, y) => x >= cutAt(y)), push)] : [PAD]) {
    solid(c, m, tones, { round: 6, grain: 0.3, bias: -0.4 });
    m.each((x, y) => { const f = Math.floor(y + Math.sin(x / 15) * 2.6 + soft(x, y, 12, 4) * 3); if (f % 4 === 0) c.blend(x, y, tones[4], 0.34); else if (f % 4 === 1) c.blend(x, y, tones[12], 0.22); }); // its fibers run from end to end
  }
  if (sick > 0) PAD.each((x, y) => { const d = x - cutAt(y), rag = noise(y, 7, 3) * 3; if (d < -rear && d > -rear - 3 - rag) c.blend(x, y, P.torn[d > -rear - 2 ? 2 : 6], sick); if (d >= 0 && d < 3 + rag) c.blend(x + push, y, P.torn[d < 2 ? 3 : 7], sick); });
}

// ---- the machine ------------------------------------------------------------------------------

const RING = WINDOW.grow(6).minus(WINDOW.shrink(4)), RACE = track(up([[63.4, 74], [63, 68], [67, 58], [77, 52.6], [86.8, 55], [91.2, 63.6], [90, 74]]));
const PLATES = { // steps 25 to 32: one for each piece of bone, never across a joint
  shinTop: (c) => plate(c, Z([[54, 94], [62, 93], [74, 94], [86, 95.4], [93, 97], [93.4, 99.4], [89.4, 105], [89.6, 110.6], [92.6, 114.4], [91, 118.4], [85, 122.6], [79, 128.6], [66.4, 128.6], [64, 118], [59, 108.6], [54, 100]]), { screws: [[118, 196], [178, 200], [140, 248], [177, 230], [130, 220]], seams: [[[108, 206], [150, 212], [180, 208]], [[150, 212], [148, 256]]], vents: [[156, 222, 10, 2], [156, 226, 10, 2], [156, 230, 10, 2]] }),
  shaft: (c) => plate(c, Z([[59.6, 131.4], [76, 132], [70.4, 152], [66, 168], [46, 168], [53, 150]]), { screws: [[128, 270], [142, 272], [118, 296]], seams: [[[100, 284], [150, 290]]], vents: [[126, 278, 9, 2], [126, 282, 9, 2]] }),
  fibula: (c) => { plate(c, Z([[47.4, 103], [50.6, 100.6], [54.4, 103.6], [55.6, 110], [52.4, 117], [49, 122], [45, 120.6], [43.8, 112]]), { bevel: 3, engrave: 0, screws: [[100, 208], [101, 224], [94, 236]], size: 2, seams: [[[88, 216], [112, 217]]] }); plate(c, S([45.4, 126], [32, 168], 2.6, 2.4), { bevel: 3, engrave: 0, screws: [[88, 260], [80, 284]], size: 2, vents: [[82, 268, 3, 7]] }); },
  thighEnd: (c) => plate(c, slab(FEMUR.shrink(3), (x, y) => y > 78 + (x - 130) * 0.06).minus(WINDOW.grow(1)), { engrave: 0, screws: [[107, 112], [106, 134], [124, 90], [150, 86], [178, 96], [191, 114], [188, 140]], seams: [[[136, 70], [140, 104]], [[176, 84], [168, 108]], [[96, 146], [128, 140]]], vents: [[112, 98, 8, 2], [111, 102, 8, 2]] }),
  ring: (c) => { plate(c, RING, { colors: P.armor, bevel: 3, engrave: 0 }); for (let i = 0; i <= 160; i++) { const [x, y] = RACE.at(i / 160); O(x, y, 2.6).each((a, b) => c.set(a, b, P.carbon[1])); } for (const s of [0.02, 0.98]) screw(c, ...RACE.at(s).slice(0, 2), 3); }, // a groove for ball bearings runs around it
  thighLow: (c) => plate(c, slab(Z([[59, 17], [75.6, 16], [77, 30], [80, 36.6], [57, 38], [59.6, 30]]), (x, y) => y > 35), { screws: [[126, 42], [146, 41], [122, 70], [150, 68]], seams: [[[112, 56], [160, 54]]], vents: [[130, 46, 9, 2], [130, 50, 9, 2]] }),
  thighTop: (c) => plate(c, Z([[48, -20], [65, -20], [70, 2], [73.4, 14.6], [57, 15.6], [54, 2]]), { screws: [[116, 6], [131, 24], [120, 25]], seams: [[[100, 16], [150, 12]]], vents: [[126, 2, 7, 2], [126, 6, 7, 2]] }),
  cap: (c) => { plate(c, HOME.cap.shrink(3), { engrave: 0, screws: [[212, 99], [221, 100], [216, 140]], size: 2, seams: [[[206, 107], [232, 109]], [[206, 132], [230, 131]]] }); solid(c, O(218, 119, 10.5), P.titan, { round: 3 }); O(218, 119, 8).each((x, y) => c.set(x, y, P.carbon[1])); }, // a small gear sits inside
};
const quadGrip = (c) => { plate(c, Z([[93.6, 36], [107, 29.4], [111.4, 35.6], [98, 42.8]]), { bevel: 3, engrave: 0, screws: [[195, 75], [215, 66]], size: 2, seams: [[[204, 62], [210, 78]]] }); plate(c, Z([[101.4, 48.6], [107.6, 45.4], [114, 47.6], [114.6, 51.4], [108, 49.6], [102.6, 52.8]]), { bevel: 3, engrave: 0, screws: [[217, 95]], size: 2 }); };
const hamGrip = (c) => { plate(c, Z([[36.6, 73], [44.6, 71.4], [46.4, 78.6], [39, 80.6]]), { bevel: 3, engrave: 0, screws: [[78, 151], [88, 149]], size: 2 }); plate(c, Z([[43, 97], [52, 95.4], [53.6, 101], [45, 103.6]]), { bevel: 3, engrave: 0, screws: [[92, 201], [102, 198]], size: 2 }); };

// The spring joint: a toothed wheel around a flat spiral spring of two strips, wound around the power core. One strip ends in an arm along the thigh bone, the other in an arm along the shin.
const HUB = [148, 123], RIM_R = 46, OUTER = 37, INNER = 19, TEETH = 40, PINION = [191, 89.5];
const STRIPS = [{ leaves: (190 / 360) * TAU, path: [[112, 117], [112, 97], [120, 75], [127, 52], [126, 26]], locks: [0.45, 0.84] }, { leaves: (25 / 360) * TAU, path: [[181, 138], [183, 160], [177, 184], [164, 210], [147, 240], [135, 276]], locks: [0.46, 0.68] }];
const PATHS = STRIPS.map((s) => track(s.path));
const sprites = new Map(); // drawn once, then placed anywhere, very quickly
const sprite = (key, drawIt) => { if (!sprites.has(key)) { const c = sheet(drawIt), list = []; c.data.forEach((v, i) => { if (v >= 0) list.push(i % FW, (i / FW) | 0, v); }); sprites.set(key, list); } return sprites.get(key); };
const place = (c, list, dx = 0, dy = 0) => { for (let i = 0; i < list.length; i += 3) c.set(list[i] + dx, list[i + 1] + dy, list[i + 2]); };
const arm = (i) => sprite(`arm${i}`, (c) => {
  const p = PATHS[i]; plate(c, T(STRIPS[i].path, (s) => 4.4 + 3.2 * Math.min(1, s * 2.2)), { bevel: 3, engrave: 0 });
  for (let n = 8; n <= p.len; n++) { const [x, y] = p.at(n / p.len); O(x, y, 1.7).each((a, b) => c.set(a, b, P.carbon[1])); } // the groove that the light runs through
  for (const s of STRIPS[i].locks) { plate(c, L(p.at(s, -11).slice(0, 2), p.at(s, 11).slice(0, 2), 5.4), { bevel: 3, engrave: 0 }); for (const o of [-11, 11]) screw(c, ...p.at(s, o).slice(0, 2), 3); }
  screw(c, ...STRIPS[i].path[0], 3);
});
function wheel(c, angle, charge) { // the base plate, the recess for the spring, and the toothed rim
  const [x0, y0] = HUB, R = RIM_R;
  for (let y = y0 - R - 3; y <= y0 + R + 3; y++) for (let x = x0 - R - 3; x <= x0 + R + 3; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, d = Math.hypot(dx, dy); if (d > R + 3) continue; const a = Math.atan2(dy, dx), lean = (dx * 0.5 + dy * 0.6) / d;
    if (d < 39) { const rib = turn((a / TAU) * 12), v = 1.6 - lean * (d > 36 ? -4 : 0.6) + (rib < 0.08 ? 2.4 : rib < 0.14 ? -1 : 0) + (Math.abs(d - 28) < 0.6 ? 2 : 0); c.set(x, y, charge > 0 ? mix(tone(P.armor, v, x, y), P.cyan[4], charge * clamp(1.15 - (d - INNER) / 22) * 0.8) : tone(P.armor, v, x, y)); continue; }
    const w = turn(((a - angle) / TAU) * TEETH), tip = w > 0.2 && w < 0.7 ? R : R - 4; if (d > tip + 1) { if (d < tip + 2.4 && c.get(x, y) >= 0) c.blend(x, y, INK, 0.4); continue; } if (d > tip) { c.set(x, y, P.titan[0]); continue; }
    const hole = turn(((a - angle) / TAU) * 10), near = Math.hypot((hole - 0.5) * 25.6, d - 40.8); if (near < 1.5) { c.set(x, y, P.carbon[1]); continue; }
    c.set(x, y, tone(P.titan, 7 - lean * (d > 41 ? 4.6 : -2.4) + (d > tip - 1.2 ? 1.6 : 0) + (near < 2.6 ? 1.4 : 0) - (d < 39.9 ? 3 : 0), x, y));
  }
}
// wound 0..1 = how tight. light(f) = how bright at f along the strip, from the hub (0) to its arm (1)
function spiral(c, wound, strips, light) {
  const long = (1.2 + 0.5 * wound) * TAU, bend = 1 - 0.24 * wound, half = 2.9 - 0.7 * wound, [x0, y0] = HUB;
  for (let y = y0 - 42; y < y0 + 42; y++) for (let x = x0 - 42; x < x0 + 42; x++) {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0, r = Math.hypot(dx, dy); if (r > OUTER + 5 || r < INNER - 2) continue; const a = Math.atan2(dy, dx); let near = 99, along = 0;
    for (let k = 0; k < strips; k++) for (let back = turn((STRIPS[k].leaves - a) / TAU) * TAU; back <= long; back += TAU) { const s = back / long, at = OUTER - (OUTER - INNER) * s ** bend; if (Math.abs(r - at) < Math.abs(near)) { near = r - at; along = 1 - s; } }
    const v = Math.abs(near) / half; if (v > 1) { if (v < 1.45) c.blend(x, y, P.titan[0], 0.85); continue; }
    const u = near / half, own = tone(P.titan, 2.6 + Math.sqrt(1 - u * u) * 5.6 - ((dx / r) * 0.52 + (dy / r) * 0.6) * u * 5 + Math.cos(2 * (a + 2.3)) * 2, x, y), glow = clamp(light(along)); c.set(x, y, glow > 0 ? mix(own, tone(P.cyan, 11 - v * 5, x, y), glow) : own);
  }
  for (const s of STRIPS.slice(0, strips)) { const a = s.leaves - long, at = (r) => [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r]; rod(c, at(17), at(22), 2.6, P.titan); } // the core grips the strips here, so you can see it wind up
}
// A coil spring around a damper. squeeze 0..1 pushes the lower collar up, so the coils really close.
function shock(c, a, b, squeeze, lit, t) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, at = (s, o = 0) => [a[0] + ux * s - uy * o, a[1] + uy * s + ux * o], top = 24, low = len * (0.86 - 0.24 * squeeze), many = 9, pitch = (low - top - 4) / many, R = 11.5;
  rod(c, at(4), at(len - 4), 3.4, P.chrome); rod(c, at(low), at(len - 8), 5.6, P.armor); for (let s = low + 8; s < len - 12; s += 5) rod(c, at(s, -5), at(s, 5), 0.8, P.titan, { outline: false });
  for (let k = 0; k < many; k++) rod(c, at(top + 2 + (k + 0.5) * pitch, R), at(top + 2 + (k + 1) * pitch, -R), 2, P.titan, { dark: 0.55 });
  const body = top + (low - top) * 0.62; rod(c, at(8), at(body), 6.4, P.armor); if (lit) rod(c, at(top + 6), at(body - 8), 2.6, P.cyan, { outline: false, bias: -2 + 2.4 * wave(t) }); rod(c, at(body, -5.4), at(body, 5.4), 1.8, P.titan);
  for (let k = 0; k < many; k++) rod(c, at(top + 2 + k * pitch, -R), at(top + 2 + (k + 0.5) * pitch, R), 2.5, P.titan);
  for (const s of [top, low]) { rod(c, at(s, -R - 1), at(s, R + 1), 3, P.titan); rod(c, at(s + (s === top ? -5 : 5), -R * 0.7), at(s + (s === top ? -5 : 5), R * 0.7), 2.4, P.armor); }
  for (const p of [a, b]) { sphere(c, ...p, 7, P.titan); screw(c, ...p, 3); }
}
const MOUNTS = [[36, 50], [21, 238]]; // where the shock absorber hangs on the two cuffs

// Armor cuffs around the leg. mid = height at x 120, lean = how it follows the tilt of the leg, inner = the side of the joint: 1 below, -1 above
const HULL = skin(0, 0).grow(6), CUFFS = [{ x0: 30, x1: 228, mid: 26, lean: -0.13, tall: 19, inner: 1, cuts: [0.3, 0.68] }, { x0: 16, x1: 186, mid: 254, lean: 0.17, tall: 18, inner: -1, cuts: [0.38, 0.74] }];
const level = ({ x0, x1, mid, lean }, x) => mid + (x - 120) * lean + 8 * Math.sin(clamp((x - x0) / (x1 - x0)) * Math.PI);
const strap = (q, a, b, u0 = -1, u1 = 2) => slab(HULL, (x, y) => { const d = (y - level(q, x)) * q.inner, u = (x - q.x0) / (q.x1 - q.x0); return d >= a && d < b && u >= u0 && u <= u1; });
function cuff(c, q) {
  const { x0, x1, tall, inner, cuts } = q, spot = (u, o) => { const x = lerp(x0, x1, u); return [x, level(q, x) + o * inner]; }; let from = -1;
  for (const to of [...cuts, 2]) { const a = Math.max(0, from), b = Math.min(1, to), slot = spot((a + b) / 2, 0); armor(c, strap(q, -tall, tall, from + 0.008, to - 0.008), { screws: [spot(a + 0.055, -tall + 9), spot(b - 0.055, -tall + 9), spot(a + 0.055, 4), spot(b - 0.055, 4)], vents: [[slot[0] - 9, slot[1] - 6, 18, 2], [slot[0] - 9, slot[1] - 2, 18, 2]] }); from = to; }
  strap(q, -tall, tall).each((x, y) => { const side = Math.abs((x - x0) / (x1 - x0) - 0.42) * 2 - 0.6; if (side > 0) c.blend(x, y, INK, Math.min(0.5, (Math.round(side * 8 + ((x + y) % 2) * 0.5) / 8) * 1.1)); }); // darker where it curves away
  plate(c, strap(q, tall - 6, tall + 1), { bevel: 3, engrave: 0 });
}
const GLOW = CUFFS.map((q) => { const list = []; strap(q, 7, 9, 0.05, 0.95).each((x, y) => { const u = (x - q.x0) / (q.x1 - q.x0); if (q.cuts.every((s) => Math.abs(u - s) > 0.035)) list.push(x, y); }); return list; }); // a line of light in both cuffs
// The guard floats in front of the kneecap in three pieces, so it never blocks the joint.
const GUARD = [
  { go: [1, -2], shape: Z([[105, 29], [114, 27], [123, 36], [127, 48], [119, 50], [113, 40]]), colors: P.armor, extra: { screws: [[227, 63], [243, 88]], seams: [[[222, 80], [250, 68]]], engrave: 6 } },
  { go: [1, 2], shape: Z([[119, 72], [128, 71], [125, 84], [117, 95], [107, 97], [114, 85]]), colors: P.armor, extra: { screws: [[245, 152], [226, 184]], seams: [[[226, 164], [252, 176]]], engrave: 6 } },
  { go: [3, 0], shape: Z([[114, 41], [125, 40], [132, 50], [134.6, 61], [131, 73], [123, 82], [114, 81], [118.5, 70], [120, 60], [118, 50]]), colors: P.titan, extra: { screws: [[238, 90], [256, 100], [255, 144], [238, 155]], seams: [[[236, 106], [270, 102]], [[236, 140], [270, 144]]], vents: [[247, 112, 14, 2], [248, 130, 13, 2]], engrave: 6 } },
];
const GUARD_LINE = track([[256, 110], [259, 122], [256, 135]]), HOSES = [[[106, 96], [97, 74], [103, 50], [92, -4]], [[164, 78], [170, 58], [163, 30], [156, -4]], [[112, 158], [95, 178], [92, 206], [106, 236], [108, 272], [90, 308]]]; // coolant to the thigh and the shin
const NOZZLES = [[198, 262], [17, 258]]; // two thrusters for step 48

const HIDE = join(FEMUR, TIBIA, FIBULA).grow(1), OPEN = HIDE.map((i) => !HIDE.d[i]); // blood runs behind the bones
const FOCUS = [[[218, 119]], [[118, 196], [178, 200]], [[128, 270], [124, 294]], [[100, 212], [88, 260]], [[107, 122], [190, 126]], [[126, 130], [182, 128]], [[136, 54]], [[122, 12]], [[180, 30], [206, 40]], [[204, 70], [217, 94]], [[70, 60], [80, 110]], [[84, 150], [98, 200]], [[50, 226], [40, 270]], [LIGAMENTS[0].at[1]], [LIGAMENTS[1].at[1], LIGAMENTS[2].at[1]], [[206, 180]], [HUB], [[120, 75], HUB], [[164, 210], HUB], [[120, 34], [110, 252]], [[262, 122]], [HUB, [104, 172], [196, 172]], [HUB, [128, 52], [164, 210]], [HUB]];

export const { draw, focus, surface } = section({
  id: 'knees', skin, sore: SORE, wraps: WRAPS, hot: (x, y) => y > 56 && y < 248,

  still(c, k) {
    const on = (n) => k.level >= n, off = 1 - (k.heal(21) + k.heal(22)) / 2, cap = front(off), pull = (def, n, seed, anchored) => (on(n) ? carbon(c, def, { seed, cap: anchored }) : muscle(c, def, { weak: k.weak, seed }));
    // Soft tissue behind the bones: hamstrings, calf, blood vessels, the thigh muscles and what fills the joint.
    pull(HAM_IN, 11, 8, on(12)); pull(SOLEUS, 13, 9); pull(CALF, 13, 5); pull(SHIN, 13, 6);
    vessel(c, VEIN.points, 2.3, P.vein); vessel(c, ARTERY.points, 1.9, P.blood);
    solid(c, POUCH, P.cartilage, { round: 5, alpha: 0.26, bias: -2, outline: false }); solid(c, FAT, FATTY, { round: 5, alpha: 0.85, grain: 1.6 }); // the fluid pouch above the joint and the soft fat below the kneecap
    pull(cap.side, 9, 7, on(10)); pull(cap.long, 9, 4, on(10));
    stamp(c, bones());
    if (!on(5)) vessel(c, TWIG.points, 0.9, P.blood, 0.6);
    for (const [n, name] of [[2, 'shinTop'], [3, 'shaft'], [5, 'thighEnd'], [7, 'thighLow'], [8, 'thighTop'], [6, 'ring']]) if (on(n)) PLATES[name](c);
    cushion(c, 1 - k.heal(19), 1 - k.heal(20), on(22) ? P.cyan : P.cartilage);
    // The cross ligaments inside the joint, then the thin leg bone, the hamstring that holds on to it, and the outer ligament.
    const tie = (i, n) => { const l = i === 3 ? { at: cap.cord, r: 6 } : LIGAMENTS[i]; if (on(n)) cable(c, l.at, i === 3 ? 4.4 : 3.6); else band(c, l.at, l.r, { progress: k.knit(i), seed: i + 2, flare: i === 3 ? 0.3 : 0.6 }); };
    tie(2, 15); tie(1, 15); bone(c, FIBULA, { round: 9, seed: 6 }); if (on(4)) PLATES.fibula(c);
    pull(HAM, 11, 3, on(12)); vessel(c, NERVE.points, 1.2, P.nerve, 0.85); tie(0, 14); if (on(12)) hamGrip(c);
    // The kneecap: its smooth back is red while it rubs and pale blue once it glides.
    tie(3, 16); cartilage(c, cap.back, 3); if (off > 0) cap.back.each((x, y) => c.blend(x, y, P.torn[5 + ((x + y) % 3)], off * 0.8)); bone(c, cap.cap, { round: 12, seed: 8 });
    if (on(1)) PLATES.cap(c); if (on(10)) quadGrip(c);
  },
  moving(c, k, t) {
    const on = (n) => k.level >= n, puff = Math.max(1 - k.heal(5), 1 - k.heal(6)), s = wave(t);
    if (!on(22)) { const behind = clipped(c, OPEN); flow(behind, ARTERY, t, { gap: 14, size: 2, trips: 2 }); flow(behind, VEIN, 1 - t, { gap: 17, size: 2, trips: 1, colors: P.vein, k: 0.7 * (1 - puff * 0.5) }); }
    if (!on(5)) flow(c, TWIG, t, { gap: 12, size: 1, trips: 1 }); spark(c, NERVE, t, { color: P.nerve[9], k: 0.85 });
    if (k.heal(20) >= 1 && !on(22)) glint(c, GLIDE, t, P.cartilage[11]); if (k.heal(22) >= 1 && !on(1)) glint(c, GROOVE, s, P.cartilage[11]); // the joint glides again
    if (on(6) && !on(17)) for (let i = 0; i < 15; i++) { const [x, y] = RACE.at(0.05 + 0.9 * ((i + t) / 15)); sphere(c, x, y, 2.5 * clamp(Math.min(i + t, 15 - i - t) * 2), P.chrome); }
    if (on(1)) gear(c, 218, 119, 8, 9, (t / 9) * TAU);
    if (on(10)) { spring(c, [202, 83], [209, 98], { r: 3.6, coils: 4, squeeze: 0.6 * s, wire: 1.3 }); spring(c, [218, 74], [223, 93], { r: 3.6, coils: 5, squeeze: 0.6 * s, wire: 1.3 }); }
    if (on(12)) { const y = lerp(159, 170, s); rod(c, [84, 160], [97, 194], 1.8, P.chrome); spring(c, [lerp(84, 97, (y - 160) / 34), y], [97, 194], { r: 5, coils: 5, wire: 1.6, rod: false }); }
    [14, 15, 15, 16].forEach((n, i) => { if (on(n)) glint(c, i === 3 ? HOME.cord : LIGAMENTS[i].at, t + i * 0.25, P.cyan[9]); });
    if (on(22)) { for (const h of HOSES) coolant(c, h, 2.8, t, { trips: 2 }); for (const [x, y] of [[104, 172], [198, 168]]) halo(c, x, y, 20, P.cyan[8], 0.45 + 0.25 * s); }
  },
  over(c, k, t) {
    const on = (n) => k.level >= n, s = wave(t), full = on(24); if (!on(17)) return;
    const wound = full ? s : on(18) ? 0.16 * s : 0, angle = full ? -s * TAU * 0.3 : (t / 10) * TAU, strips = on(19) ? 2 : on(18) ? 1 : 0;
    const light = !on(23) ? () => 0 : (f) => (full ? 0.28 + 0.3 * s : 0) + (full ? 0.6 : 0.8) * wave(f * 1.5 - t) ** 3;
    if (on(22)) halo(c, ...HUB, full ? 78 : 62, P.cyan[7], full ? 0.4 + 0.25 * s : 0.3);
    place(c, sprite('bracket', (q) => plate(q, B([[170, 80], [190, 76], [204, 86], [200, 100], [184, 106], [168, 100]]), { bevel: 3, engrave: 0, screws: [[176, 86]] }))); // holds the small drive gear
    gear(c, ...PINION, 11, 10, -angle * 4 + 0.16); wheel(c, angle, !on(22) ? 0 : full ? 0.75 + 0.25 * s : 0.6);
    if (strips < 2) for (let i = 0; i < 6; i++) screw(c, HUB[0] + Math.cos(i * TAU / 6 + 0.26) * 31, HUB[1] + Math.sin(i * TAU / 6 + 0.26) * 31, 3); // the bolts of the hub
    if (strips) spiral(c, wound, strips, light); for (let i = 0; i < strips; i++) { place(c, arm(i)); if (on(23)) energy(c, PATHS[i], t, { wide: 2, pulses: 2, k: full ? 1 : 0.85 }); }
    reactor(c, ...HUB, 17, on(22) ? 1 : 0, full ? turn(t * 2) : t);
    if (on(20)) for (const q of CUFFS.keys()) place(c, sprite(`cuff${q}`, (w) => { if (q) bracketLow(w); else bracketTop(w); cuff(w, CUFFS[q]); })); // the cuffs close over the ends of the arms
    if (on(23)) GLOW.forEach((list, n) => { for (let i = 0; i < list.length; i += 2) c.blend(list[i], list[i + 1], P.cyan[9], 0.5 + 0.45 * wave(list[i] / 80 - t + n * 0.5)); });
    if (full) for (const [i, [x, y]] of NOZZLES.entries()) place(c, sprite(`nozzle${i}`, (w) => nozzle(w, x, y)));
    if (on(20) && !full) shock(c, ...MOUNTS, 0.35 * s, on(22), t);
    if (on(21)) { // the guard hovers a little in and out
      const drift = full ? 1 : 0.55; if (on(22)) for (const y of [96, 122, 146]) halo(c, 238, y, 11, P.cyan[8], 0.35 + 0.2 * s);
      GUARD.forEach((g, i) => place(c, sprite(`guard${i}`, (w) => plate(w, g.shape, { colors: g.colors, bevel: 4, ...g.extra })), Math.round(g.go[0] * s * drift), Math.round(g.go[1] * s * drift)));
      if (on(23)) energy(c, GUARD_LINE.points.map(([x, y]) => [x + Math.round(3 * s * drift), y]), t, { wide: 2, pulses: 1 });
    }
  },
  finish(c, k, t) {
    if (k.level < 24 || k.surface) return c;
    // Full power: thigh and shin press together, the cushion and both springs squeeze, and then everything pushes apart again.
    const out = new Canvas(FW, FH), s = wave(t), d = Math.round(4 * s), a = 170 + d, b = 187 - d;
    for (let y = 0; y < FH; y++) { const from = y < a ? Math.max(0, y - d) : y > b ? Math.min(FH - 1, y + d) : Math.round(170 + ((y - a) / (b - a)) * 17); out.data.set(c.data.subarray(from * FW, from * FW + FW), y * FW); }
    for (const [x, y] of NOZZLES) jet(out, x, y + 5 - d, Math.PI / 2, 10, 62, t);
    shock(out, [MOUNTS[0][0], MOUNTS[0][1] + d], [MOUNTS[1][0], MOUNTS[1][1] - d], s, 1, t);
    waves(out, t, 0.75 + 0.25 * s); return out;
  },

  muscles(c, m) {
    const pull = (def, seed) => muscle(c, def, { colors: m.colors, cord: m.cord, seed }), { at, cap, cord, long } = front(1 - Math.max(0, Math.min(2, m.step - 20)) / 2);
    muscle(c, SKINNED.joint, { colors: m.colors.map((v, i) => mix(v, m.cord[Math.max(0, i - 3)], 0.42)), cord: m.cord, seed: 20 }); // the capsule around the joint
    pull(HAM_IN, 21); pull(SKINNED.calf, 22); pull(SKINNED.outer, 24); pull(SKINNED.shin, 25); pull(long, 26);
    pull({ ...SKINNED.side, a: [...SKINNED.side.a, at([-6, -9])], b: [...SKINNED.side.b, at([0, -13])] }, 27);
    band(c, SKINNED.strap, 8.4, { colors: m.cord, seed: 28, flare: 0.1 }); pull(HAM, 23); // the long band down the outer thigh
    for (const [p, r] of [[[at([-5, 4]), [196, 160], [184, 186]], 4], [[[122, 112], [115, 160], [107, 206]], 4.4]]) band(c, p, r, { colors: m.cord, seed: 29, flare: 0.4 });
    solid(c, Z([[46, 101], [50.5, 98.6], [56, 102.5], [57.5, 109], [54.4, 116], [49, 119.6], [44, 116], [42.4, 108]]), m.bone, { round: 9 }); solid(c, Z([[86, 108], [93.5, 109], [95.6, 114.6], [92, 122], [84, 122], [81, 115]]), m.bone, { round: 9 });
    band(c, cord, 7, { colors: m.cord, seed: 30, flare: 0.3 }); solid(c, cap, m.bone, { round: 13 });
  },

  focus(step) {
    if (step <= 6) return null;
    if (step <= 18) return { kind: 'knit', points: LIGAMENTS[Math.floor((step - 7) / 3)].at };
    if (step <= 20) return { kind: 'move', points: step <= 19 ? [[150, 170], [164, 170]] : [[106, 170], [154, 170], [198, 168]] };
    if (step <= 22) return { kind: 'move', points: [[-6, -8], [-7, 0], [-4, 8]].map(seat(1 - (Math.ceil(step) - 20) / 2)) };
    if (step <= 23) return { kind: 'free', points: [[80, 44], [160, 30], [80, 258], [140, 268]] };
    if (step <= 24) return { kind: 'color', points: [[60, 30], [184, 30], [56, 226], [80, 100]] };
    return { kind: 'power', points: FOCUS[Math.min(24, Math.ceil(step) - 24) - 1] };
  },
});

const bracketTop = (c) => plate(c, B([[24, 40], [36, 36], [52, 32], [54, 52], [46, 60], [30, 60]]), { bevel: 3, engrave: 0 }), bracketLow = (c) => plate(c, B([[10, 230], [28, 226], [44, 240], [42, 258], [24, 256], [10, 246]]), { bevel: 3, engrave: 0 }); // they carry the shock absorber
function nozzle(c, x, y) { plate(c, B([[x - 14, y - 26], [x + 4, y - 28], [x + 10, y - 12], [x + 9, y - 4], [x - 9, y - 4], [x - 12, y - 14]]), { colors: P.armor, bevel: 4, engrave: 0, screws: [[x - 2, y - 18]] }); plate(c, B([[x - 9, y - 6], [x + 9, y - 6], [x + 12, y + 4], [x - 12, y + 4]]), { bevel: 3, engrave: 0 }); }
function waves(c, t, k) { // rings of power that roll away from the knee, on the empty film only
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    if (c.data[y * FW + x] >= 0) continue; const dx = x - HUB[0], dy = y - HUB[1], r = Math.hypot(dx, dy), f = (r - 96) / 62; if (f <= 0 || f >= 1) continue;
    const a = Math.abs(Math.atan2(dy, Math.abs(dx))), w = turn(f * 3 - t), thick = 0.46 * (1 - (a / 0.95) ** 2); if (w > thick) continue; const v = Math.sin((w / thick) * Math.PI) * Math.sin(f * Math.PI); c.data[y * FW + x] = mix(FILM, tone(P.cyan, 4 + v * 7, x, y), clamp(0.15 + v) * k);
  }
}

function even(mask, round) { // softer light, without ridges where an edge runs almost level
  const { lit } = relief(mask, round), old = lit.slice(); mask.each((x, y) => { let sum = 0, n = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (mask.has(x + i, y + j)) { sum += old[(y + j) * FW + x + i]; n++; } lit[y * FW + x] = sum / n; });
}
let ivory = null; // the bones never change, so they are drawn once
function bones() {
  return (ivory ??= sheet((c) => {
    even(TIBIA, 18); even(FEMUR, 19); bone(c, TIBIA, { round: 18, seed: 5 }); bone(c, FEMUR, { round: 19, seed: 4 });
    const lines = (list, k) => { for (const g of list) for (let i = 0; i <= g.len; i++) { const [x, y] = g.at(i / g.len); if (c.get(x, y) >= 0) { c.blend(x, y, P.bone[3], k); c.blend(x, y + 1, P.bone[12], k * 0.8); } } };
    lines(GRAIN, 0.3); lines(SCARS, 0.36);
    const { d } = relief(WINDOW, 9); WINDOW.each((x, y) => c.blend(x, y, mix(C.flesh, C.fleshIn, soft(x, y, 14, 6)), Math.min(0.86, (d[y * FW + x] / 9) * 0.95 + ((x + y) % 2 ? 0.1 : -0.06)))); // see-through in the middle, so the cross ligaments show
    for (const m of LINING) cartilage(c, m, 3);
  }));
}
const GLIDE = track(up([[53, 83], [64, 86.4], [77, 87.6], [90, 86], [98, 82]])), GROOVE = track([[204, 100], [202, 118], [206, 138]]);
// The muscle picture, which the scan sweep starts from.
const SKINNED = {
  joint: { a: up([[52, 30], [46.4, 52], [46.4, 72], [50, 94], [58, 118]]), b: up([[92, 34], [102, 52], [104.6, 72], [99, 96], [90, 116]]), strands: 11 },
  calf: { a: up([[50, 54], [36, 80], [22, 106], [14.5, 128], [11, 150], [8, 174]]), b: up([[54, 57], [55, 76], [52, 95], [47, 114], [40, 134], [34, 154], [30, 174]]), root: 0.12, strands: 6 },
  outer: { a: up([[49, 116], [44, 132], [38, 152], [33, 174]]), b: up([[59, 112], [58, 130], [53, 152], [46, 174]]), root: 0.08, strands: 3 },
  shin: { a: up([[70, 101], [62.5, 114], [60, 132], [55, 152], [48, 174]]), b: up([[82, 102], [89.6, 116], [87, 135], [79, 153], [70, 174]]), root: 0.1, strands: 5 },
  side: { a: up([[47, -14], [51.4, 8], [61, 28], [82, 44]]), b: up([[86, -14], [92, 8], [99, 27]]), tendon: 0.8, strands: 7 },
  strap: up([[48, -14], [52, 10], [58, 38], [70, 70], [86, 96]]),
};
