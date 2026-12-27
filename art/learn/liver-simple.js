// Level 1: one working liver cell. The cell is art/liver-cell.js, healthy; this adds what comes and goes: sugar, poisons, proteins and bile.
//   draw({ sec, pick }) -> Canvas, W x H, parts, hit
import { W, H, draw as cell } from '../liver-cell.js';
import { turn } from '../gut-kit.js';
import { shades, pen, orb, curve, clamp } from '../micro-kit.js';

export { W, H };
const SWEET = shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa'), STORED = shades('#5a3404', '#a87010', '#f0b428', '#ffe07c', '#fffbe0'), BAD = shades('#1c1440', '#4c3a9c', '#9078f0', '#c8b8ff', '#ffffff'), DONE = shades('#3c4458', '#7884a0', '#b8c4dc', '#e4ecfa', '#ffffff'), ALB = shades('#5a4a3a', '#a08a6c', '#e4d0a8', '#fff0d0', '#ffffff'), BILE = shades('#1a5a2a', '#3c9c40', '#80dc5c', '#c8f890', '#ffffff');
const HEALTHY = { v: 0, near: [0, 0, 0, 0, 0, 0], seed: 1 };
const STORE = [[202, 130], [206, 78], [212, 184], [172, 76], [150, 72], [196, 212]]; // where sugar is put away
const SUGAR = STORE.map(([x, y]) => curve([[254, 214], [250, 160], [232, y], [218, y], [x, y]]));
const POISON = curve([[262, 60], [252, 64], [232, 66], [214, 66], [176, 66], [146, 82]]), HARMLESS = [curve([[146, 82], [112, 70], [84, 88], [66, 112], [56, 140]]), curve([[146, 82], [176, 90], [214, 88], [234, 92], [258, 40]])];
const PROTEIN = curve([[118, 128], [128, 176], [172, 176], [214, 158], [234, 156], [256, 100], [262, 36]]), DRAIN = [curve([[88, 74], [72, 104], [56, 144]]), curve([[86, 212], [70, 180], [56, 146]]), curve([[56, 144], [36, 145]])];
export function draw({ sec = 0 } = {}) {
  const c = cell(HEALTHY, { t: (sec / 6) % 1, clear: 1 }), p = pen(c), fade = (u, k = 10) => clamp(u * k) * clamp((1 - u) * k), run = (l, u, r, col, k = 1) => { const [x, y] = l.at(u * l.len); orb(p, x, y, r, col, k); };
  SUGAR.forEach((l, i) => { const u = turn(i * 0.618034 + sec / 13); if (u < 0.72) run(l, u / 0.72, 3.2, SWEET, clamp(u * 9)); else { const [x, y] = STORE[i], k = clamp((1 - u) * 8); for (const [a, b] of [[-3, 0], [3, -1], [0, 4], [0, -4]]) orb(p, x + a, y + b, 2.4, STORED, k); } }); // sugar goes in and is packed away
  for (let j = 0; j < 3; j++) { const v = sec / 14 + j / 3, u = turn(v); if (u < 0.5) run(POISON, u * 2, 3.2, BAD, clamp(u * 12)); else run(HARMLESS[(Math.floor(v) + j) % 2], (u - 0.5) * 2, 2.8, DONE, clamp((1 - u) * 9)); } // poison goes in, something harmless comes out
  for (let j = 0; j < 3; j++) { const u = turn(j / 3 + 0.1 + sec / 15); run(PROTEIN, u, 3, ALB, fade(u)); const [x, y] = PROTEIN.at(u * PROTEIN.len); orb(p, x + 3.4, y + 1.6, 2, ALB, fade(u)); }
  DRAIN.forEach((l, i) => { for (let j = 0; j < 2; j++) { const u = turn(j / 2 + i * 0.3 + sec / 8); run(l, u, 1.9, BILE, fade(u, 6)); } });
  return c;
}
export const parts = { blood: [258, 150], store: [202, 130], clean: [146, 82], maker: [102, 128], power: [205, 158], bile: [56, 144] };
const MORE = { blood: [[262, 70], [254, 210], [250, 110], [262, 240]], store: [[206, 78], [212, 184], [196, 212]], clean: [[160, 76]], maker: [[112, 140], [92, 140]], power: [[124, 188], [167, 174], [182, 194], [148, 208], [190, 95], [108, 82], [78, 142], [181, 144], [105, 160], [200, 108]], bile: [[72, 104], [70, 180], [86, 212], [88, 76]] };
export function hit(x, y) { let best = null, least = 24; for (const [id, at] of Object.entries(parts)) for (const [a, b] of [at, ...MORE[id]]) { const d = Math.hypot(a - x, b - y); if (d < least) { least = d; best = id; } } return best; }
