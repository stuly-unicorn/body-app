// The zoomed-in joint: bones, ligaments, tendons and muscles, seen from one of four sides. The names point at what hurts on that side.
// The shapes are those of the left side of the body. The right side is the mirror image.
import { build } from './shapes.js';
import { Ink } from '../moves/ink.js';
import { ankle } from './ankle.js';
import { knee } from './knee.js';
import { hip } from './hip.js';
import { shoulder } from './shoulder.js';
import { elbow } from './elbow.js';
import { hand } from './hand.js';
import { arm } from './arm.js';
import { neck } from './neck.js';
import { upperBack } from './upper-back.js';
import { lowerBack } from './lower-back.js';
import { chest } from './chest.js';
import { core } from './core.js';
import { glute } from './glute.js';
import { quad, hamstring } from './thigh.js';
import { calf } from './calf.js';

export const JOINTS = { ankles: ankle, knees: knee, hips: hip, shoulders: shoulder, elbows: elbow, hands: hand, biceps: arm, neck: neck, upperBack: upperBack, lowerBack: lowerBack, chest: chest, core: core, glutes: glute, quads: quad, hamstrings: hamstring, calves: calf };
for (const k in JOINTS) if (!JOINTS[k]) delete JOINTS[k]; // TODO remove when all are drawn
export const WIDE = 390, HIGH = 440; // the size of the picture in points. Its labels are written at this size
const PAPER = '#fffdec', INK = '#17171a', DOTS = '#b4b6c6', FONT = 'ui-monospace, "SF Mono", Menlo, monospace';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const between = (a, b) => ((b - a) % 360 + 540) % 360 - 180; // the short way round, in degrees

export const camera = (id, side) => { const J = JOINTS[id], v = J.views[side]; return { yaw: v.yaw, pitch: v.pitch, mid: v.mid ?? J.mid, half: (v.half ?? J.half) * 1.18 }; };
export const partsOf = (id, side) => JOINTS[id].views[side].hot.map((k) => JOINTS[id].soft[k].name);
export const nearest = (id, yaw) => { const V = JOINTS[id].views, far = (s) => Math.abs(between(yaw, V[s].yaw)); return Object.keys(V).sort((a, b) => far(a) - far(b))[0]; };
export const travel = (a, b, t) => { const e = t * t * (3 - 2 * t), m = (p, q) => p + (q - p) * e; return { yaw: a.yaw + between(a.yaw, b.yaw) * e, pitch: m(a.pitch, b.pitch), half: m(a.half, b.half), mid: a.mid.map((v, i) => m(v, b.mid[i])) }; };

// labels: 0 hidden to 1 fully there. mirror: the right side of the body.
export function drawCloseup(canvas, id, side, cam, { color, labels = 1, mirror = false }) {
  const J = JOINTS[id], hot = J.views[side].hot, W = canvas.width, H = canvas.height, k = W / WIDE, h = H / k, ctx = canvas.getContext('2d'), c = { ...cam, tone: rgb(color) };
  Ink.draw(build(J, Object.fromEntries(hot.map((x) => [x, 1])), J.views[side].off), c, [0, 1], W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); ctx.fillStyle = DOTS;
  const dot = Math.max(1, Math.round(k * 0.9)); for (let y = 10; y < h; y += 20) for (let x = 10; x < WIDE; x += 20) ctx.fillRect(Math.round(x * k), Math.round(y * k), dot, dot);
  if (mirror) ctx.setTransform(-1, 0, 0, 1, W, 0);
  ctx.drawImage(Ink.canvas, 0, 0); ctx.setTransform(k, 0, 0, k, 0, 0);
  if (labels <= 0) return;
  ctx.globalAlpha = labels;
  const L = hot.map((x) => { const [a, b] = Ink.spot(c, J.spots[x], W, H); return { x: (mirror ? 1 - a : a) * WIDE, y: b * h, o: J.soft[x] }; }).sort((a, b) => a.x - b.x), half = Math.ceil(L.length / 2);
  for (const [list, right] of [[L.slice(0, half), false], [L.slice(half), true]]) {
    list.sort((a, b) => a.y - b.y); let y = 0;
    list.forEach((l, i) => { y = Math.max(i ? y + 54 : 14, Math.min(l.y - 20, h - 40 - 54 * (list.length - 1 - i))); label(ctx, l, y, right); });
  }
  ctx.globalAlpha = 1;
}
const wrap = (s) => { const out = ['']; for (const p of s.split(' ')) if ((out.at(-1) + p).length > 15 && out.at(-1)) out.push(p); else out[out.length - 1] += (out.at(-1) ? ' ' : '') + p; return out; };
function label(ctx, { x, y, o }, top, right) {
  const tx = right ? WIDE - 10 : 10, name = wrap(o.name);
  const text = (s, yy, f) => { ctx.font = `${f} ${FONT}`; ctx.textAlign = right ? 'right' : 'left'; ctx.strokeStyle = PAPER; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeText(s, tx, yy); ctx.fillStyle = INK; ctx.fillText(s, tx, yy); };
  ctx.font = `600 13px ${FONT}`; const sx = tx + (right ? -1 : 1) * (ctx.measureText(name[0]).width + 5);
  const line = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, top + 7); ctx.lineTo(x, y); ctx.stroke(); };
  if (right ? sx > x : sx < x) { line(PAPER, 3.5); line(INK, 1); }
  const disc = (c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  disc(PAPER, 5); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); disc(INK, 2.4);
  let yy = top + 11; for (const s of name) { text(s, yy, '600 13px'); yy += 14; } for (const s of wrap(o.latin)) { text(s, yy, '11px'); yy += 12; }
}
