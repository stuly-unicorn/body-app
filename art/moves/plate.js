// One moving plate: paper, figure, two scan lines with the heat between them, muscle labels, bars and joint angles.
import { V, Mesh } from './geometry.js';
import { stand, skin } from './figure.js';
import { Ink } from './ink.js';
import { MOVING, mid, easy } from './poses.js';
import './shoulders.js';
import './shoulders-sides.js';
import './hips.js';
import './hips-sides.js';
import './knees.js';
import './hamstrings.js';
import './ankles.js';
import './ankles-outer.js';
import './ankles-sides.js';
import './arms.js';
import './trunk.js';
import './chest-core.js';
import './legs.js';
export { MOVING };
const NAMES = { deltFront: ['Front shoulder', 'anterior deltoid'], deltSide: ['Side shoulder', 'middle deltoid'], deltRear: ['Rear shoulder', 'posterior deltoid'], cuff: ['Rotator cuff', 'infraspinatus +3'], teres: ['Teres major', 'below the shoulder'], chest: ['Chest', 'pectoralis major'], biceps: ['Biceps', 'biceps brachii'], triceps: ['Triceps', 'triceps brachii'], forearm: ['Forearm', 'wrist muscles'], extensors: ['Back of forearm', 'wrist extensors'], flexors: ['Front of forearm', 'wrist flexors'], hand: ['Hand', 'small hand muscles'], neck: ['Front of neck', 'sternomastoid'], neckBack: ['Back of neck', 'splenius + levator'], trapUp: ['Upper traps', 'trapezius'], trapMid: ['Middle traps', 'trapezius'], trapLow: ['Lower traps', 'trapezius'], lats: ['Lats', 'latissimus dorsi'], serratus: ['Serratus', 'serratus anterior'], abs: ['Abs', 'rectus abdominis'], obliques: ['Obliques', 'external oblique'], lowerBack: ['Lower back', 'erector spinae'], glutes: ['Glutes', 'gluteus maximus'], hipSide: ['Side of hip', 'gluteus medius'], hipFront: ['Front of hip', 'iliopsoas'], quads: ['Front thigh', 'quadriceps'], thighIn: ['Inner thigh', 'adductors'], hamstrings: ['Hamstrings', 'biceps femoris +2'], calves: ['Calf', 'gastroc + soleus'], shin: ['Shin', 'tibialis anterior'], outer: ['Outer shin', 'peroneals'], foot: ['Foot', 'toe tendons'], sole: ['Sole', 'plantar fascia'] };
const IDLE = { shoulders: ['quads', 'calves', 'hamstrings', 'abs', 'shin'], hips: ['biceps', 'forearm', 'chest', 'triceps', 'lats'], hamstrings: ['chest', 'biceps', 'deltFront', 'abs', 'triceps'], ankles: ['chest', 'lats', 'biceps', 'abs', 'glutes'], elbows: ['quads', 'calves', 'glutes', 'abs'], hands: ['quads', 'calves', 'glutes', 'abs'], neck: ['quads', 'calves', 'biceps', 'abs'], trunk: ['calves', 'biceps', 'shin', 'forearm'] };
const ANGLES = { shoulders: ['shoulder', 'elbow'], hips: ['hip', 'knee'], hamstrings: ['hip', 'knee'], ankles: ['knee', 'ankle'], elbows: ['shoulder', 'elbow'], hands: ['elbow', 'wrist'], neck: ['neck', 'shoulder'], trunk: ['trunk', 'hip'] };
const places = {}, CREAM = '#fffdec', INK = '#17171a', FONT = 'ui-monospace, "SF Mono", Menlo, monospace', TOP = 98;
export const moment = (m, s) => { if (m.loop) return s / m.loop % 1; const go = m.go ?? 1.7, hold = m.hold ?? 0.5, rest = m.rest ?? 0.7, x = s % (2 * go + hold + rest); return x < go ? easy(x / go) : x < go + hold ? 1 : x < 2 * go + hold ? easy(1 - (x - go - hold) / go) : 0; };
// the colors come in from the top, stay for a few moves, then leave the same way: [upper line, lower line]
export const scanAt = (s) => { const x = s % 12, d = (a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))); return [d(8.6, 9.6), d(0.5, 1.5)]; };
const bend = (a, b, c) => Math.round(Math.acos(Math.max(-1, Math.min(1, V.dot(V.unit(V.sub(a, b)), V.unit(V.sub(c, b)))))) * 180 / Math.PI);
const joints = { shoulder: (B, s) => bend(B.go('trunk', [18 * s, 110, -1]), B.go('scap', [18 * s, 141, -1]), B.go('hum', [18 * s, 111, -1])), elbow: (B, s) => bend(B.go('hum', [18 * s, 141, -1]), B.go('hum', [18 * s, 111, -1]), B.go('wrist', [18 * s, 85, -1])),
  hip: (B, s) => bend(B.go('pelvis', [9 * s, 141, 0]), B.go('pelvis', [9 * s, 91, 0]), B.go('femur', [9 * s, 49, 0])), knee: (B, s) => bend(B.go('femur', [9 * s, 91, 0]), B.go('femur', [9 * s, 49, 0]), B.go('tibia', [9 * s, 8, -1])), wrist: (B, s) => bend(B.go('wrist', [18 * s, 111, -1]), B.go('wrist', [18 * s, 85, -1]), B.go('hand', [18 * s, 75, -1])), neck: (B) => bend(B.go('thorax', [0, 122, -4]), B.go('thorax', [0, 152, -4]), B.go('head', [0, 182, -4])), trunk: (B) => bend(B.go('pelvis', [0, 81, 0]), B.go('pelvis', [0, 101, 0]), B.go('thorax', [0, 136, 0])), ankle: (B, s) => bend(B.go('tibia', [9 * s, 49, 0]), B.go('tibia', [9 * s, 8, -1]), B.go('foot', [9 * s, 8, 16])) };
let worn = null; // the skin of the move on screen. Only one is kept, because each takes two megabytes
const skinOf = (name) => (worn?.name === name ? worn : (worn = Object.assign(new Mesh(), { name })));
// where the figure's square sits on the taller plate
const lens = (m, w, h) => { const half = m.half * h / w, up = (TOP + w / 2 - h / 2) / h * 2 * half, r = m.pitch * Math.PI / 180, y = m.yaw * Math.PI / 180; return { yaw: m.yaw, pitch: m.pitch, half, mid: V.add(m.mid, [-Math.sin(y) * -Math.sin(r) * -up * -1, Math.cos(r), Math.cos(y) * -Math.sin(r)].map((v, i) => i === 0 ? -Math.sin(y) * Math.sin(r) : v), up) }; };
const heatOf = (m, t, key) => { const h = m.heat[key]; return m.loop || m.go < 1.2 ? h : 0.2 + (h - 0.2) * (0.25 + 0.75 * t); };
function setUp(name, part, w, h) { // finds quiet spots for the labels, once
  const m = MOVING[name], cam = lens(m, w, h), mesh = skinOf(name), gw = 34, gh = Math.round(h / 10), small = document.createElement('canvas'), busy = new Float32Array(gw * gh); small.width = gw; small.height = gh; const sx = small.getContext('2d', { willReadFrequently: true }), spots = [];
  for (const t of m.loop ? [0, 0.25, 0.5, 0.75] : [0, 0.5, 1]) { const B = stand(m.pose(t)); spots.push(skin(mesh, B, {}, m.props?.(B) ?? [])); Ink.draw(mesh, cam, [0, 0], w, h); sx.clearRect(0, 0, gw, gh); sx.drawImage(Ink.canvas, 0, 0, gw, gh); const d = sx.getImageData(0, 0, gw, gh).data; for (let i = 0; i < busy.length; i++) busy[i] += d[i * 4 + 3] / 255; }
  const said = Object.fromEntries(m.labels.map(([, does, key]) => [key.replace(/[LR]$/, ''), does])), end = spots[spots.length - 1];
  const keys = Object.entries(m.heat).filter(([, v]) => v >= 0.45).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => /[LR]$/.test(k) ? [k, k] : [k, Ink.spot(cam, end[k + 'L'], w, h)[2] > Ink.spot(cam, end[k + 'R'], w, h)[2] ? k + 'L' : k + 'R']);
  const taken = [], labels = keys.map(([heat, at]) => { const g = at.slice(0, -1), [x, y] = Ink.spot(cam, end[at], w, h).map((v, i) => v * [w, h, 1][i]), wide = Math.max(NAMES[g][0].length * 7.6, NAMES[g][1].length * 6.7, (said[g] ?? 'works a little').length * 6.7) + 4; let best = null;
    for (const right of [false, true]) for (let ly = TOP + 4; ly < h - 74; ly += 8) { const lx = right ? w - 12 - wide : 12; if (taken.some(([a, b, c]) => Math.abs(b - ly) < 50 && a < lx + wide && lx < a + c)) continue; let cost = Math.hypot((right ? lx : lx + wide) - x, ly + 10 - y) * 0.05;
      for (let gy = Math.floor(ly / h * gh); gy <= (ly + 42) / h * gh; gy++) for (let gx = Math.floor(lx / w * gw); gx <= (lx + wide) / w * gw; gx++) cost += (busy[Math.min(gh - 1, gy) * gw + Math.min(gw - 1, gx)] || 0) * 0.5; if (!best || cost < best.cost) best = { cost, lx, ly, right }; }
    if (!best) return null; taken.push([best.lx, best.ly, wide]); return { ...best, wide, heat, at, g, does: said[g] }; }).filter(Boolean);
  const main = keys[0][1].slice(-1) === 'L' ? 1 : -1; return { labels, cam, main, part };
}
const word = (h) => h > 0.8 ? 'works the most' : h > 0.6 ? 'works hard' : h > 0.3 ? 'works a little' : 'at rest', pull = (h) => h > 0.8 ? 'stretches most' : h > 0.6 ? 'stretches well' : h > 0.3 ? 'stretches a bit' : 'relaxed';
export function plate(canvas, name, part, kind, t, scan) {
  const m = MOVING[name], ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, w = +canvas.dataset.w, k = W / w, h = H / k, P = places[name] ??= setUp(name, part, w, h), mesh = skinOf(name), B = stand(m.pose(t)), heat = Object.fromEntries(Object.keys(m.heat).map((g) => [g, heatOf(m, t, g)]));
  const where = skin(mesh, B, heat, m.props?.(B) ?? []), y0 = TOP - 6, span = h - 34 - y0, line = scan.map((v) => v <= 0 ? 0 : v >= 1 ? h : y0 + v * span); Ink.draw(mesh, P.cam, [line[0] / h, line[1] / h], W, H);
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#b4b6c6'; const dot = Math.max(1, Math.round(k * 0.9)); for (let y = 10; y < h; y += 20) for (let x = 10; x < w; x += 20) ctx.fillRect(Math.round(x * k), Math.round(y * k), dot, dot);
  ctx.drawImage(Ink.canvas, 0, 0); ctx.save(); ctx.scale(k, k); { const f = ctx.createLinearGradient(0, 72, 0, 112); f.addColorStop(0, '#fffdec'); f.addColorStop(1, '#fffdec00'); ctx.fillStyle = f; if (m.near) ctx.fillRect(0, 0, w, 112); } ctx.fillStyle = ctx.strokeStyle = INK; ctx.lineWidth = 1;
  const text = (s, x, y, font, side = 'left', halo = true) => { ctx.font = `${font} ${FONT}`; ctx.textAlign = side; if (halo) { ctx.strokeStyle = CREAM; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); } ctx.fillText(s, x, y); ctx.strokeStyle = INK; ctx.lineWidth = 1; };
  // bars
  const sides = Object.entries(heat).map(([g, v]) => [NAMES[g.replace(/[LR]$/, '')][0], v]).sort((a, b) => b[1] - a[1]).slice(0, 3), quiet = IDLE[part].filter((g) => !Object.keys(m.heat).some((q) => q.replace(/[LR]$/, '') === g)).slice(0, 2);
  const bar = (n, v, y) => { text(n, 12, y, '11px', 'left', false); for (let i = 0; i < 10; i++) if (i < Math.round(v * 10)) ctx.fillRect(112 + i * 6, y - 8, 6, 9); else ctx.fillRect(114.5 + i * 6, y - 4, 1, 1); };
  text(kind === 'S' ? '\u25B2 Stretching most' : kind === 'M' ? '\u25B2 Used most' : '\u25B2 Working hardest', 12, 18, '600 11px', 'left', false); sides.forEach(([n, v], i) => bar(n, v, 32 + i * 12)); text('\u25BC Barely used', 12, 32 + sides.length * 12 + 5, '600 11px', 'left', false); quiet.forEach((g, i) => { if (i < 2) bar(NAMES[g][0], 0.1, 32 + sides.length * 12 + 17 + i * 12); });
  // joint angles of the figure
  ANGLES[part].forEach((j, i) => text(`${j} ${String(joints[j](B, P.main)).padStart(3)}\u00B0`, w - 12, 18 + i * 13, '11px', 'right', false));
  // labels: each one shows while its muscle is between the lines
  for (const l of P.labels) { const [px, py] = Ink.spot(P.cam, where[l.at], W, H), x = px * w, y = py * h, a = Math.max(0, Math.min(1, (line[1] - y) / 22)) * Math.max(0, Math.min(1, (y - line[0]) / 22 + (line[0] <= 0 ? 9 : 0))); if (a <= 0) continue; ctx.globalAlpha = a;
    const tx = l.right ? w - 12 : 12, side = l.right ? 'right' : 'left', v = heat[l.heat]; ctx.font = `600 12px ${FONT}`; const nw = ctx.measureText(NAMES[l.g][0]).width, sx = l.right ? tx - nw - 5 : tx + nw + 5, ex = sx + (l.right ? -10 : 10);
    ctx.strokeStyle = CREAM; ctx.lineWidth = 3; for (let pass = 0; pass < 2; pass++) { ctx.beginPath(); ctx.moveTo(sx, l.ly + 7); ctx.lineTo(ex, l.ly + 7); ctx.lineTo(x, y); if (pass) { ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); } else { ctx.globalAlpha = a * 0.5; ctx.stroke(); ctx.globalAlpha = a; } }
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
    text(NAMES[l.g][0], tx, l.ly + 11, '600 12px', side); text(NAMES[l.g][1], tx, l.ly + 24, '11px', side); text(v > 0.42 && l.does ? l.does : (kind === 'S' ? pull : word)(v), tx, l.ly + 37, '11px', side); ctx.globalAlpha = 1; }
  // scan lines
  scan.forEach((v, i) => { if (v <= 0 || v >= 1) return; const y = Math.round(line[i]) + 0.5; ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke(); }); const lead = scan[0] > 0 ? 0 : 1; if (scan[lead] > 0 && scan[lead] < 1) { const y = Math.min(line[lead], h - 58); ctx.fillStyle = INK; ctx.fillRect(w - 72, y + 6, 60, 18); ctx.fillStyle = CREAM; text('THERMAL', w - 42, y + 19, '11px', 'center', false); }
  // color scale
  const g = ctx.createLinearGradient(w - 132, 0, w - 12, 0); ['#1a4df2', '#1ab8ed', '#40d959', '#fad91a', '#f5381a'].forEach((c, i) => g.addColorStop(i / 4, c)); ctx.fillStyle = g; ctx.fillRect(w - 132, h - 24, 120, 6); ctx.fillStyle = INK; text('little', w - 132, h - 8, '10px', 'left'); text('a lot', w - 12, h - 8, '10px', 'right'); ctx.restore();
}
