// One section of a liver lobule for studying. The tissue is art/liver-lobule.js in its healthy state; this adds glucose, the three zones, and cells that die in zone 3.
//
//   FIRST     { W, H, parts, draw({ sec, pick, fed }), hit }     fed: true after a meal (glucose goes into the cells), false when fasting (glucose comes out)
//   MEDICINE  { W, H, parts, draw({ sec, pick, harm }), hit }    harm: null, 'low' (too little blood) or 'over' (a paracetamol overdose). In both the cells of zone 3 die first
//   zone(x, y) -> 1 to 3.   lost(harm) -> the cells that are drawn dead
import { Canvas, hex, mix, noise } from '../pixel.js';
import { soft, turn } from '../gut-kit.js';
import * as L from '../liver-lobule.js';
import { shades, smooth, tone, pen, orb, clamp, lerp } from '../micro-kit.js';
import { dimmer, around } from './map.js';

export const { W, H } = L;
const SWEET = shades('#6a2454', '#a8488a', '#e07cc0', '#f8b4e0', '#fff0fa'), DRUG = shades('#3c4458', '#7884a0', '#b8c4dc', '#e4ecfa', '#ffffff'), TOXIC = shades('#4c0008', '#a00c1c', '#f02c38', '#ff8478', '#ffe4dc'), GHOST = shades('#6a4a4c', '#967070', '#b89490', '#d2b4ac', '#e6d0c6'), DUSK = hex('#241038');
const [VX, VY] = L.VEIN, FAR = Math.hypot(L.PORTAL[0] - VX, L.PORTAL[1] - VY), HALF = 6.2; // HALF: from the middle of a sinusoid to its wall
const depth = (x, y) => clamp((Math.hypot(x - VX, y - VY) - L.RV) / (FAR - L.RV - 24)); // 0 at the central vein, 1 at the portal triad
export const zone = (x, y) => { const k = depth(x, y); return k > 0.67 ? 1 : k > 0.33 ? 2 : 3; };
const dead = new Set(L.CELLS.filter((e) => depth(e.x, e.y) + (noise(e.id, 9, 63) - 0.5) * 0.12 < 0.31).map((e) => e.id));
export const lost = (harm) => (harm ? L.CELLS.filter((e) => dead.has(e.id)) : []);

const near = (x, y, [a, b], r) => Math.hypot(a - x, b - y) < r, KUPFFER = [97, 94];
const feeds = (x, y) => L.inTract(x, y) > 1, line = (o) => (o.u < 0.5 ? o.k : o.k + 1);
function place(x, y) { // what lies at a point of the tissue
  if (near(x, y, L.PORTAL, 23)) return 'portal'; if (near(x, y, L.ARTERY, 13)) return 'artery'; if (near(x, y, L.BILEWAY, 13)) return 'duct'; if (near(x, y, L.VEIN, L.RV + 3)) return 'central';
  const o = L.spot(x, y), n = line(o); if (o.off < HALF + 2 && (feeds(x, y) || (n >= 2 && n <= 4 && x > L.PORTAL[0]))) return 'sinusoid'; if (!feeds(x, y)) return null; return o.wide / 2 - o.off < 3 ? 'canal' : 'cell';
}
const whereFirst = (x, y) => (near(x, y, KUPFFER, 9) ? 'kupffer' : place(x, y)), whereMedicine = (x, y) => { const at = whereFirst(x, y); return at === 'cell' || at === 'canal' ? `zone${zone(x, y)}` : at; };
const dimFirst = dimmer(W, H, whereFirst), dimMedicine = dimmer(W, H, whereMedicine);

// ---- glucose, drawn larger than life ---------------------------------------------------------------------------------------------------------------------
const RUNS = L.LINES.slice(2, 5), DOTS = Array.from({ length: 30 }, (_, i) => ({ line: i % RUNS.length, start: turn(i * 0.618034), at: lerp(0.16, 0.74, noise(i, 1, 5)), side: noise(i, 2, 5) < 0.5 ? 1 : -1 }));
function first({ sec = 0, pick = null, fed = true } = {}) {
  const c = new Canvas(W, H); c.data.set(L.draw(0, { t: turn(sec / 9) }).data); const p = pen(c), gone = 0.2;
  for (const e of DOTS) {
    const l = RUNS[e.line], v = turn(e.start + sec / 14); let u, off, k;
    if (fed) { if (v > e.at + gone) continue; u = Math.min(v, e.at); off = smooth(((v - e.at) / gone) * 1.4) * 17 * e.side; k = clamp((e.at + gone - v) / 0.06) * clamp(v / 0.04); } // stored as glycogen
    else { const from = e.at - gone; if (v < from) continue; u = Math.max(v, e.at); off = (1 - smooth(((v - from) / gone) * 1.4)) * 17 * e.side; k = clamp((v - from) / 0.06) * clamp((1 - v) / 0.04); } // released into the blood
    const [x, y, dx, dy] = l.at(u * l.len); orb(p, x - dy * off, y + dx * off, 2.6, SWEET, k);
  }
  return dimFirst(c, pick, null);
}

// ---- the zones ---------------------------------------------------------------------------------------------------------------------------------------------
const TINT = [null, hex('#ff5a48'), hex('#b860c8'), hex('#3c6cf0')]; let ground = null;
function map() { // for every pixel: its zone, and whether it belongs to a cell that dies
  if (ground) return ground; const zones = new Uint8Array(W * H), cells = new Uint8Array(W * H), wet = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = L.spot(x + 0.5, y + 0.5); zones[i] = zone(x, y); const at = place(x + 0.5, y + 0.5); if (at === 'cell' && o.off > HALF + 1.7 && dead.has(o.id)) cells[i] = 1; if (at === 'sinusoid') wet[i] = 1.01 - depth(x, y); else if (at === 'central') wet[i] = 1; else if (at !== 'cell' && at !== 'canal') wet[i] = -1; }
  return (ground = { zones, cells, wet });
}
const WAYS = L.LINES.slice(1, 6), PILLS = Array.from({ length: 34 }, (_, i) => ({ line: WAYS[i % 5], start: turn(i * 0.618034), at: lerp(0.62, 0.8, noise(i, 3, 5)), side: noise(i, 4, 5) < 0.5 ? 1 : -1 }));
function medicine({ sec = 0, pick = null, harm = null } = {}) {
  const c = new Canvas(W, H), { zones, cells, wet } = map(), low = harm === 'low'; c.data.set(L.draw(0, { t: turn(sec / (low ? 18 : 9)), flow: low ? 0.45 : 1 }).data); const p = pen(c);
  for (let i = 0; i < W * H; i++) {
    const z = zones[i], x = i % W, y = (i / W) | 0; let v = c.data[i];
    if (harm && cells[i]) { // a dead cell: pale, swollen, and its nucleus fades away
      const r = v >> 16, g = (v >> 8) & 255, b = v & 255, core = b > g + 26 && b > r * 0.86; v = tone(GHOST, core ? 5.4 + (soft(x, y, 3, 82) - 0.5) * 2 : 2.4 + ((r * 0.5 + g * 0.5) / 255) * 9.4 + (soft(x, y, 4, 83) - 0.5) * 2.4, x, y);
    } else if (wet[i] > 0) v = mix(v, DUSK, wet[i] * (low ? 0.42 : 0.2)); // the blood loses oxygen on its way
    else if (!wet[i]) v = mix(v, TINT[z], 0.17);
    if (x && zones[i - 1] !== z && y % 6 < 3 && !near(x, y, L.VEIN, L.RV)) v = hex('#fff4e0'); c.data[i] = v;
  }
  if (harm === 'over') for (const e of PILLS) { // paracetamol rides in with the blood; in zone 3 the cells turn it into the toxic NAPQI
    const v = turn(e.start + sec / 17), gone = 0.22; if (v > e.at + gone) continue; const [x, y, dx, dy] = e.line.at(Math.min(v, e.at) * e.line.len), in3 = smooth(((v - e.at) / gone) * 2.4), off = in3 * 16 * e.side, k = clamp((e.at + gone - v) / 0.05) * clamp(v / 0.04); orb(p, x - dy * off, y + dx * off, 2.6, in3 > 0.4 ? TOXIC : DRUG, k);
  }
  return dimMedicine(c, pick, null);
}

// ---- names --------------------------------------------------------------------------------------------------------------------------------------------------
const on = (pts, u) => { const v = clamp(u) * (pts.length - 1), a = Math.min(pts.length - 2, Math.floor(v)); return [lerp(pts[a][0], pts[a + 1][0], v - a), lerp(pts[a][1], pts[a + 1][1], v - a)]; };
const spots = { portal: L.PORTAL, artery: L.ARTERY, duct: L.BILEWAY, sinusoid: L.LINES[3].at(120).slice(0, 2), kupffer: KUPFFER, central: L.VEIN };
const inside = (x, y) => L.CELLS.filter((e) => e.n > 300).reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b)), middle = (x, y) => { const e = inside(x, y); return [e.x, e.y]; };
export const SPOT = L.CELL_SPOT; // where the lens opens for one cell
export const FIRST = { W, H, parts: { ...spots, cell: L.CELL_SPOT, canal: on(L.CANALS[2], 0.4) }, draw: first, hit: around(whereFirst, 12) };
export const MEDICINE = { W, H, parts: { ...spots, zone1: middle(110, 205), zone2: middle(168, 170), zone3: middle(236, 118) }, draw: medicine, hit: around(whereMedicine, 12) };
