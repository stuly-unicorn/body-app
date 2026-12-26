// The brain powers the body: every finished region sends a stream of light from the head down through the body map.
// Only for looks. It never changes the progress of a section.
import { mix, hex } from './pixel.js';
import { REGIONS } from '../data/brain.js';

const WHITE = hex('#ffffff'), THREAD = hex('#8fe6ff'), HUES = REGIONS.map((r) => hex(r.color)), MIRROR = 111;
const SPINE = [[56, 14], [56, 36], [56, 40], [56, 104]], ARM = [[56, 40], [46, 43], [30, 49], [24, 64], [19, 86], [14, 106], [11, 122], [11, 133]], LEG = [[56, 104], [49, 112], [45, 130], [44, 153], [42, 172], [43, 194], [40, 206]];
const flip = (pts) => pts.map(([x, y]) => [MIRROR - x, y]);
// Every path as single pixels, each with its distance from the head.
const pathsOf = (fine) => {
  const walk = (pts, from) => { const out = []; let d = from; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(fine * Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), step = Math.hypot(bx - ax, by - ay) / n; for (let k = 0; k < n; k++) { out.push([Math.round((ax + ((bx - ax) * k) / n) * fine), Math.round((ay + ((by - ay) * k) / n) * fine), d]); d += step; } } return out; };
  return [walk(SPINE, 0), walk(ARM, 26), walk(flip(ARM), 26), walk(LEG, 90), walk(flip(LEG), 90)].flat();
}, made = {}, paths = (fine) => (made[fine] ??= pathsOf(fine));
const FAR = Math.max(...paths(1).map(([, , d]) => d)) + 14, AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// fine: how many pixels one step of the first body map has in c.
// finished: the numbers of the finished regions. seconds: how long the picture has been running. moving: false with Reduce Motion.
export function drawNerves(c, seconds, finished, { moving = true, fine = 1 } = {}) {
  const PATHS = paths(fine), halo = fine === 1 ? AROUND.map(([a, b]) => [a, b, 0.75]) : [[-2, 0, 0.3], [-1, 0, 0.6], [2, 0, 0.6], [3, 0, 0.3], [0, 1, 0.3]];
  const n = finished.length; if (!n) return c;
  const put = (x, y, color, k) => { const i = y * c.w + x; if (c.data[i] >= 0) c.data[i] = mix(c.data[i], color, Math.min(1, k)); };
  for (const [x, y] of PATHS) { put(x, y, THREAD, 0.2 + 0.04 * n); if (fine > 1) put(x + 1, y, THREAD, 0.14 + 0.03 * n); }
  if (!moving) return c;
  const once = 5.4 - 0.36 * n; // seconds from head to toe: faster with every region
  finished.forEach((region, i) => {
    const at = (((seconds / once + i / n) % 1) + 1) % 1 * FAR, color = HUES[region - 1];
    for (const [x, y, d] of PATHS) { const back = at - d; if (back < 0 || back > 20) continue; const k = 1 - back / 20; put(x, y, back < 2.5 ? WHITE : color, 0.45 + 0.55 * k); if (back < 12) for (const [a, b, m] of halo) put(x + a, y + b, color, m * k); if (fine > 1) put(x + 1, y, back < 2.5 ? WHITE : color, 0.4 + 0.5 * k); }
  });
  for (let y = 9 * fine; y < 17 * fine; y++) for (let x = 49 * fine; x < 63 * fine; x++) { const d = Math.hypot((x / fine - 55.5) / 7, (y / fine - 13) / 4); if (d < 1) put(x, y, HUES[finished[Math.floor(seconds * 1.2) % n] - 1], (1 - d) * 0.5); } // the brain glows through the skull
  return c;
}
// The day the brain is complete: one wave of light runs down and lights up every section. p runs 0 to 1.
export function wave(c, p, fine = 1) {
  const line = p * (c.h / fine + 70) - 10;
  for (let y = 0; y < c.h; y++) { const back = line - y / fine; if (back < 0 || back > 60) continue; const k = back < 5 ? back / 5 : (1 - (back - 5) / 55) ** 1.4, color = HUES[Math.floor(((y / c.h) * 1.4 + p) * 8) % 8]; for (let x = 0; x < c.w; x++) { const i = y * c.w + x, v = c.data[i]; if (v < 0) continue; const light = (v >> 16) + ((v >> 8) & 255) + (v & 255); if (light > 90) c.data[i] = mix(v, mix(color, WHITE, 0.5), k * 0.8 * Math.min(1, light / 260)); } }
  return c;
}
