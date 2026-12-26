// Puts pixel pictures on the screen and plays the weekly upgrade animations.
import { Canvas, hex, mix, noise } from '../art/pixel.js';
import { glowing, scan } from '../art/scan.js';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FPS = 14; // chunky on purpose, like the art

export function blit(el, canvas) {
  if (el.width !== canvas.w || el.height !== canvas.h) { el.width = canvas.w; el.height = canvas.h; }
  el.style.imageRendering = canvas.k > 1 ? 'auto' : ''; // its pixels are smaller than a screen point, so they do not land on whole ones
  const ctx = el.getContext('2d'), img = ctx.createImageData(canvas.w, canvas.h), out = new Uint32Array(img.data.buffer);
  for (let i = 0; i < out.length; i++) { const c = canvas.data[i]; if (c >= 0) out[i] = 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16); }
  ctx.putImageData(img, 0, 0);
}

// The same, on the near-black film with light around it.
export const show = (el, canvas, reach) => blit(el, glowing(canvas, reach));

// Largest size that fits where every art pixel covers a whole number of screen pixels, so nothing looks uneven.
// An iPad, also turned sideways or in a large window. style.css has the same rule. A phone on its side is not tall enough.
export const tablet = () => innerWidth >= 700 && innerHeight >= 600;
export const column = () => Math.min(innerWidth, tablet() ? 760 : 560); // how wide a screen's content may get

export function fit(el, w, h, maxW, maxH) {
  el.classList.remove('fine'); // only the detailed section pictures use the full width, see place() in app.js
  const dpr = window.devicePixelRatio || 1, scale = Math.max(1, Math.floor(Math.min(maxW / w, maxH / h) * dpr)) / dpr;
  el.style.width = `${w * scale}px`; el.style.height = `${h * scale}px`;
}

// Large pictures: never smaller than one screen point for every art pixel, even if the edges then run off a narrow phone.
export const fitWide = (el, { W, H }, extra) => fit(el, W, H, Math.max(W, column() - 40), Math.max(H, innerHeight - extra));

// Fills the width of the screen with the part of a picture that matters: from left to right and top to bottom, in art pixels.
// What lies outside it is cut off by the box around the canvas. Leaves room below for the text.
export function fitPart(el, { W, H }, [left, top, right, bottom]) {
  const scale = Math.min(column() / (right - left), (innerHeight * 0.6) / (bottom - top));
  el.classList.remove('fine');
  Object.assign(el.style, { width: `${W * scale}px`, height: `${H * scale}px`, marginTop: `${-top * scale}px`, transform: `translateX(${(-(left + right) / 2) * scale}px)` });
  el.parentNode.style.height = `${(bottom - top) * scale}px`;
}
export function unfitPart(el) { el.style.marginTop = el.style.transform = el.parentNode.style.height = ''; }

export function loop(fn, fps = FPS) {
  let id, last = -1, start;
  const tick = (now) => {
    start ??= now;
    const frame = Math.floor(((now - start) / 1000) * fps);
    if (frame !== last) { last = frame; if (fn(frame, (now - start) / 1000) === false) return; }
    id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}

const SPARK = {
  cool: ['#bfe9ff', '#7fc4f0', '#ffffff'], knit: ['#ffe6da', '#f6bcb2', '#ff8d86'], gold: ['#fff7cf', '#ffe06a', '#f2b824'],
  free: ['#fffdf5', '#cfc8bd', '#a59fa3'], move: ['#ecfbff', '#8fc0d6', '#ffffff'], color: ['#ffb8a4', '#f0a08a', '#ffffff'],
  power: ['#ffffff', '#93f5ff', '#25cdea'], bonus: ['#ffffff', '#fff7cf', '#93f5ff'],
};
for (const k in SPARK) SPARK[k] = SPARK[k].map(hex);

const dot = (c, x, y, color) => { if (x >= 1 && y >= 1 && x < c.w - 1 && y < c.h - 1) c.set(x, y, color); };
function star(c, x, y, size, [bright, mid]) {
  dot(c, x, y, bright);
  if (size > 1) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(c, x + i, y + j, mid);
  if (size > 2) for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) dot(c, x + i, y + j, mid);
}

// Sparks while the change happens. t runs 0 to 1.
function sparks(c, { kind, points }, t) {
  const colors = SPARK[kind];
  for (let i = 0; i < 26; i++) {
    const born = noise(i, 1, 4) * 0.8, age = (t - born) / 0.28;
    if (age < 0 || age > 1) continue;
    const [px, py] = points[Math.floor(noise(i, 2, 4) * points.length)], a = noise(i, 3, 4) * Math.PI * 2, color = colors[i % 3];
    if (kind === 'cool') { // steam lifting off
      const x = px + Math.cos(a) * 12 + Math.sin(age * 6 + i) * 2, y = py + Math.sin(a) * 8 - age * 26;
      dot(c, x, y, color); if (age < 0.6) dot(c, x + 1, y, color); if (age < 0.4) dot(c, x, y + 1, color);
    } else if (kind === 'free') { // scraps falling
      const x = px + Math.cos(a) * (6 + age * 22), y = py + Math.sin(a) * 6 + age * age * 40;
      dot(c, x, y, color); dot(c, x + 1, y + (i % 2), color); dot(c, x + 2, y, color);
    } else if (kind === 'move') { // motion streaks
      const x = px + Math.cos(a) * 14, y = py + Math.sin(a) * 14 - age * 6;
      for (let k = 0; k < 4 - age * 3; k++) dot(c, x + k, y, color);
    } else { // sparks thrown outward
      const r = 3 + age * (kind === 'power' ? 34 : 18);
      star(c, px + Math.cos(a) * r, py + Math.sin(a) * r, age < 0.35 ? 2 : 1, [color, colors[1]]);
    }
  }
}
export function twinkle(c, pixels, frame, count = 5, colors = SPARK.bonus) {
  for (let i = 0; i < count; i++) {
    const beat = frame + i * 5, turn = Math.floor(beat / 12), phase = beat % 12;
    if (phase > 6) continue;
    const [x, y] = pixels[Math.floor(noise(i, turn, 8) * pixels.length)];
    star(c, x, y, [1, 2, 3, 3, 2, 1, 1][phase], colors);
  }
}
const copy = (c) => { const n = new Canvas(c.w, c.h); n.data.set(c.data); n.k = c.k; return n; };
const solid = (c) => { const p = []; for (let i = 0; i < c.data.length; i++) if (c.data[i] >= 0) p.push([i % c.w, Math.floor(i / c.w)]); return p; };

// Plays one upgrade: hold on "before", let the change happen, light up exactly the pixels that changed, then settle.
// The light is one soft glow that fades. It never blinks, because fast blinking is unsafe for some people.
// Returns a function that stops it. onDone runs once, when the new picture is in place. rest runs once the light has faded,
// for pictures that then start to move by themselves.
export function playUpgrade(el, pic, { from, to, bonus = false, big = false, onDone, rest }) {
  const after = pic.draw(to), before = pic.draw(from), focus = bonus ? null : pic.focus(to);
  el.classList.toggle('mirror', pic.mirror);
  if (calm()) { show(el, after, pic.reach); onDone?.(); rest?.(); return () => {}; }
  const hold = bonus ? 0.2 : 0.7, change = bonus ? 0 : 1.9, glow = big ? 1.1 : 0.7;
  const diff = []; for (let i = 0; i < after.data.length; i++) if (after.data[i] !== before.data[i] && after.data[i] >= 0) diff.push(i);
  const lit = solid(after), white = hex('#ffffff'), tint = SPARK[bonus ? 'bonus' : focus.kind][1];
  let finished = false;
  show(el, before, pic.reach);
  const between = new Map(), part = (p) => { const k = Math.round(p * 12) / 12; if (!between.has(k)) between.set(k, pic.draw(from + k)); return between.get(k); }; // big pictures: 12 stages are enough
  return loop((frame, t) => {
    let c;
    if (t < hold) c = before;
    else if (t < hold + change) {
      const p = (t - hold) / change, ease = p * p * (3 - 2 * p);
      c = copy(to - from === 1 ? (pic.slow ? part(ease) : pic.draw(from + ease)) : p < 0.5 ? before : after);
      sparks(c, focus, p);
    } else {
      if (!finished) { finished = true; onDone?.(); }
      const s = t - hold - change;
      c = copy(after);
      if (s < glow) { const left = (1 - s / glow) ** 1.5; for (const i of diff) c.data[i] = mix(c.data[i], mix(tint, white, 0.5), left * 0.85); }
      if (rest && s >= glow + 0.4) { rest(); return false; }
      if (s < 2.6 || bonus || big) twinkle(c, lit, frame, bonus || big ? 9 : 4, bonus ? SPARK.bonus : [white, tint]);
    }
    show(el, c, pic.reach);
  });
}

// Quiet life for a picture that is just being looked at: sore areas throb, bonus weeks sparkle.
export function idle(el, pic, step, { shine = 0 } = {}) {
  el.classList.toggle('mirror', pic.mirror);
  const still = pic.draw(step), lit = solid(still);
  show(el, still);
  if (calm() || (step >= 6 && !shine)) return () => {};
  const beat = step < 6 ? Array.from({ length: 8 }, (_, i) => pic.draw(step, { pulse: 1 + Math.sin((i / 8) * Math.PI * 2) * 0.22 })) : [still];
  return loop((frame) => {
    const c = copy(beat[frame % beat.length]);
    if (shine) twinkle(c, lit, frame, Math.min(9, 3 * shine));
    show(el, c);
  }, 7);
}

// A loop that repeats exactly, such as breathing. Each frame is drawn once and then kept.
export function cycle(el, frames, make, fps = 10, reach = undefined) {
  const kept = [], frame = (t) => glowing(make(t), reach);
  blit(el, (kept[0] = frame(0)));
  if (calm()) return () => {};
  return loop((n) => { const i = n % frames; blit(el, (kept[i] ??= frame(i / frames))); }, fps);
}

// Opening a section: the muscle first, then one line of light moves down and leaves the X-ray behind it.
// Returns a function that stops it. onDone runs once, when the X-ray is complete.
export function scanIn(el, pic, step, colors, onDone) {
  const hold = 0.3, sweep = 0.85;
  el.classList.toggle('mirror', pic.mirror);
  if (calm()) { show(el, pic.draw(step)); onDone(); return () => {}; }
  const muscle = glowing(pic.surface(step, colors));
  blit(el, muscle);
  let xray;
  return loop((_, t) => {
    if (!xray) { xray = glowing(pic.draw(step)); return true; } // worked out while the muscle is on screen
    const p = Math.max(0, (t - hold) / sweep);
    if (p >= 1) { blit(el, xray); onDone(); return false; }
    if (p > 0) blit(el, scan(muscle, xray, p * 0.65 + p * p * (3 - 2 * p) * 0.35));
    return true;
  }, 30);
}
