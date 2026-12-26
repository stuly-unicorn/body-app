// Shooting stars behind the body: every few seconds one crosses the window. Between two of them nothing runs, so it is easy
// on the battery. They stay behind the body, the window frame, Neptune and the ships. None with Reduce Motion.
import { calm, loop } from './stage.js';

const HUES = ['190,225,255', '255,225,245', '200,205,255', '255,240,205'], between = (a, b) => a + Math.random() * (b - a);
// Neptune with its rings, and the ships, as seen from the middle of the sill: [x, y, half width, half height]. On an iPad they are `size` times as big.
const NEAR = [[-133, -76, 50, 50], [130, -48, 62, 20], [161, -366, 24, 9]];

// The body hides the middle of the window, so the stars use the open places: across behind the legs, across behind the neck,
// or steeply down one side. w and h: the size of the window.
export function newStar(w, h, big = Math.random() < 0.22, way = Math.random()) {
  const s = Math.random() < 0.5 ? 1 : -1, speed = between(300, 430), side = (x) => (s > 0 ? x : w - x), length = big ? between(170, 220) : between(100, 150), hue = HUES[Math.floor(Math.random() * HUES.length)];
  const [x, y, angle, far] = way < 0.45 ? [side(-10), h - between(130, 235), between(0.08, 0.3), w + 90]
    : way < 0.72 ? [side(-10), between(0.18, 0.27) * h, between(0.05, 0.22), w + 90]
    : [side(between(4, 40)), between(0.2, 0.34) * h, between(1.3, 1.5), h * 0.62];
  return { x, y, dx: Math.cos(angle) * s, dy: Math.sin(angle), speed, length, big, life: far / speed, hue };
}
// Paints a star that has been flying for t seconds. Every dot is a whole point, like the picture behind it.
export function paintStar(ctx, w, h, s, t, size = 1) {
  const k = Math.min(1, t / 0.12, (s.life - t) / 0.35), X = s.x + s.dx * s.speed * t, Y = s.y + s.dy * s.speed * t, tail = Math.min(s.length, s.speed * t); if (k <= 0) return;
  const dot = (x, y, a, wide = 1, color = s.hue) => { x = Math.round(x); y = Math.round(y); if (a <= 0.02 || NEAR.some(([i, j, rx, ry]) => (((x - w / 2) / size - i) / rx) ** 2 + (((y - h) / size - j) / ry) ** 2 < 1)) return; ctx.fillStyle = `rgba(${color},${a})`; ctx.fillRect(x, y, wide, wide); };
  for (let d = 0; d < tail; d++) { const f = (1 - d / tail) ** 1.4 * k, x = X - s.dx * d, y = Y - s.dy * d; dot(x, y, f, d < tail * (s.big ? 0.6 : 0.35) ? 2 : 1); if (s.big && d < tail * 0.3) dot(x, y - 1, f * 0.35, 1); if (d % 9 === 4) dot(x + Math.sin(d * 7) * 3, y + Math.cos(d * 5) * 3 + t * 5, f * 0.6); }
  const arm = s.big ? 7 : 4; for (let i = -arm; i <= arm; i++) { const a = (1 - Math.abs(i) / (arm + 1)) * k * 0.8; dot(X + i, Y, a); dot(X, Y + i, a); }
  dot(X, Y, k, 2, '255,255,255');
}
// awake(): whether the main screen is in view. Returns start(width, height, size), to be called whenever the size changes.
export function shootingStars(canvas, awake) {
  const ctx = canvas.getContext('2d'); let timer = 0, stop = () => {}, last = 0, size = 1;
  const rest = (seconds) => { clearTimeout(timer); timer = setTimeout(fly, seconds * 1000); };
  function fly() {
    if (calm() || document.hidden || !awake()) return rest(2);
    const w = canvas.width, h = canvas.height, stars = [{ s: newStar(w, h), at: 0 }]; if (Math.random() < 0.25) stars.push({ s: newStar(w, h), at: between(0.15, 0.5) }); // now and then two
    last = Math.max(...stars.map(({ s, at }) => at + s.life));
    stop = loop((_, t) => { ctx.clearRect(0, 0, w, h); if (t > last || !awake()) { rest(between(2.5, 7)); return false; } for (const { s, at } of stars) if (t > at) paintStar(ctx, w, h, s, t - at, size); return true; }, 30);
  }
  return (w, h, k = 1) => { stop(); size = k; canvas.width = Math.round(w); canvas.height = Math.round(h); canvas.style.width = `${canvas.width}px`; canvas.style.height = `${canvas.height}px`; rest(1.5); };
}
