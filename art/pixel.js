// Small pixel-art toolkit: masks (which pixels a shape covers), shading, and blending.
// No dependencies, so the same code runs in the browser and in Node.

export const hex = (s) => parseInt(s.slice(1), 16);
export const ramp = (...colors) => colors.map(hex);

export class Canvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Int32Array(w * h).fill(-1); // -1 = transparent
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.data[y * this.w + x];
  }
  set(x, y, color) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = color;
  }
  blend(x, y, color, amount) {
    const under = this.get(x, y);
    this.set(x, y, under < 0 ? color : mix(under, color, amount));
  }
  draw(src, ox, oy, scale = 1) {
    for (let y = 0; y < src.h * scale; y++)
      for (let x = 0; x < src.w * scale; x++) {
        const c = src.data[Math.floor(y / scale) * src.w + Math.floor(x / scale)];
        if (c >= 0) this.set(ox + x, oy + y, c);
      }
  }
}

export function mix(a, b, t) {
  const u = 1 - t; // written out for each channel, because this runs many thousand times for every frame
  return (Math.round(((a >> 16) & 255) * u + ((b >> 16) & 255) * t) << 16) | (Math.round(((a >> 8) & 255) * u + ((b >> 8) & 255) * t) << 8) | Math.round((a & 255) * u + (b & 255) * t);
}

// ---- masks -------------------------------------------------------------

export class Mask {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x] === 1; }
  add(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = 1; }
  // Row by row, from the top left. Most shapes are small, so it jumps from one covered run to the next.
  each(fn) {
    const { d, w } = this;
    for (let i = d.indexOf(1); i >= 0; i = d.indexOf(1, i)) {
      let y = (i / w) | 0, x = i - y * w;
      do { fn(x, y); i++; if (++x === w) { x = 0; y++; } } while (d[i] === 1);
    }
  }
  map(fn) { const m = new Mask(this.w, this.h); for (let i = 0; i < m.d.length; i++) m.d[i] = fn(i) ? 1 : 0; return m; }
  or(o) { const m = new Mask(this.w, this.h), a = this.d, b = o.d; for (let i = 0; i < a.length; i++) m.d[i] = a[i] | b[i]; return m; }
  and(o) { const m = new Mask(this.w, this.h), a = this.d, b = o.d; for (let i = 0; i < a.length; i++) m.d[i] = a[i] & b[i]; return m; }
  minus(o) { const m = new Mask(this.w, this.h), a = this.d, b = o.d; for (let i = 0; i < a.length; i++) m.d[i] = a[i] & (b[i] ^ 1); return m; }
  grow(n = 1) {
    let m = this;
    for (let k = 0; k < n; k++) {
      const { w, h } = this, next = new Mask(w, h), d = next.d;
      m.each((x, y) => { const i = y * w + x; d[i] = 1; if (x + 1 < w) d[i + 1] = 1; if (x) d[i - 1] = 1; if (y + 1 < h) d[i + w] = 1; if (y) d[i - w] = 1; });
      m = next;
    }
    return m;
  }
  // Treats the canvas border as inside, so shapes that run off the edge get no outline there.
  shrink(n = 1) {
    let m = this;
    for (let k = 0; k < n; k++) {
      const { w, h } = this, d = m.d, next = new Mask(w, h);
      m.each((x, y) => { const i = y * w + x; if ((x + 1 === w || d[i + 1]) && (!x || d[i - 1]) && (y + 1 === h || d[i + w]) && (!y || d[i - w])) next.d[i] = 1; });
      m = next;
    }
    return m;
  }
  edge() { return this.minus(this.shrink(1)); }
}

// Smooth closed curve through the points (Catmull-Rom).
export function curve(points, closed = true, detail = 8) {
  const n = points.length, out = [];
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < detail; s++) {
      const t = s / detail;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t
        + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

export function fill(w, h, poly) {
  const m = new Mask(w, h), rows = []; // rows: where the outline crosses the middle of each row
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length], end = Math.min(h - 1, Math.ceil(Math.max(y1, y2)));
    for (let y = Math.max(0, Math.floor(Math.min(y1, y2)) - 1); y <= end; y++) {
      const cy = y + 0.5;
      if ((y1 <= cy) !== (y2 <= cy)) (rows[y] ??= []).push(x1 + ((cy - y1) / (y2 - y1)) * (x2 - x1));
    }
  }
  rows.forEach((xs, y) => {
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < w && x + 0.5 < xs[i + 1]; x++) m.d[y * w + x] = 1;
  });
  return m;
}

export const blob = (w, h, points) => fill(w, h, curve(points));

// Only looks at the pixels a shape could touch, so small shapes are quick.
const span = (low, high, max) => [Math.max(0, Math.floor(low) - 1), Math.min(max, Math.ceil(high) + 1)];
export function ellipse(w, h, cx, cy, rx, ry) {
  const m = new Mask(w, h), [x0, x1] = span(cx - Math.abs(rx), cx + Math.abs(rx), w), [y0, y1] = span(cy - Math.abs(ry), cy + Math.abs(ry), h);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++)
    if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) m.d[y * w + x] = 1;
  return m;
}

// Thick line; r can differ at each end (r1 -> r2). Adds to `m` if one is given.
export function limb(w, h, [x1, y1], [x2, y2], r1, r2 = r1, m = new Mask(w, h)) {
  const dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy || 1, r = Math.max(r1, r2), [xa, xb] = span(Math.min(x1, x2) - r, Math.max(x1, x2) + r, w), [ya, yb] = span(Math.min(y1, y2) - r, Math.max(y1, y2) + r, h);
  for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) {
    const px = x + 0.5 - x1, py = y + 0.5 - y1, t = Math.max(0, Math.min(1, (px * dx + py * dy) / len));
    if (Math.hypot(px - dx * t, py - dy * t) <= r1 + (r2 - r1) * t) m.d[y * w + x] = 1;
  }
  return m;
}

export function line(x1, y1, x2, y2, fn) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  for (let i = 0; i <= n; i++) fn(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), i / n);
}
export function path(points, fn) {
  for (let i = 0; i + 1 < points.length; i++) line(...points[i], ...points[i + 1], fn);
}

// ---- shading -----------------------------------------------------------

// Distance from each covered pixel to the nearest uncovered one, up to max.
// Works column by column, then row by row, so large soft shapes are as quick as small ones.
export function depth(mask, max) {
  const { w, h } = mask, out = new Float32Array(w * h), up = new Uint8Array(w * h), far = Math.ceil(max) + 1, R = Math.ceil(max);
  let xa = w, xb = -1; const ya = Math.floor(mask.d.indexOf(1) / w), yb = Math.floor(mask.d.lastIndexOf(1) / w); if (yb < 0) return out; // only the rows and columns with something in them
  mask.each((x) => { if (x < xa) xa = x; if (x > xb) xb = x; });
  for (let x = Math.max(0, xa); x <= xb; x++) {
    for (let y = ya, d = ya ? 0 : far; y <= yb; y++) { const i = y * w + x; d = mask.d[i] ? Math.min(far, d + 1) : 0; up[i] = d; }
    for (let y = yb, d = yb < h - 1 ? 0 : far; y >= ya; y--) { const i = y * w + x; d = mask.d[i] ? Math.min(far, d + 1) : 0; if (d < up[i]) up[i] = d; }
  }
  mask.each((x, y) => {
    let best = Infinity; const at = y * w + x; // from the pixel outward, until everything further away is too far to matter
    for (let i = 0; i <= R && i * i < best; i++) {
      if (x + i < w) { const v = up[at + i]; if (v <= R) { const d = i * i + v * v; if (d < best) best = d; } }
      if (x >= i) { const v = up[at - i]; if (v <= R) { const d = i * i + v * v; if (d < best) best = d; } }
    }
    out[y * w + x] = Math.min(max, Math.sqrt(best));
  });
  return out;
}

const LIGHT = (() => { const v = [-0.55, -0.6, 0.62], l = Math.hypot(...v); return v.map((c) => c / l); })();

// Returns a brightness step (0..levels-1) for every pixel, as if the shape were rounded and lit from the top left.
export function shade(mask, { round = 5, levels = 4, bias = 0 } = {}) {
  const { w, h } = mask, d = depth(mask, round), height = new Float32Array(w * h), out = new Int8Array(w * h).fill(-1);
  for (let i = 0; i < d.length; i++) if (d[i]) { const t = Math.min(1, d[i] / round); height[i] = round * Math.sqrt(1 - (1 - t) ** 2); }
  // The height with its neighbors mixed in. Every value is needed about four times, so it is kept. known has one extra pixel all around.
  const known = new Float64Array((w + 2) * (h + 2)).fill(-1);
  const H = (x, y) => { const i = (y + 1) * (w + 2) + x + 1; return known[i] >= 0 ? known[i] : (known[i] = blur(x, y)); };
  const blur = (x, y) => {
    let s = 0, n = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const X = Math.min(w - 1, Math.max(0, x + i)), Y = Math.min(h - 1, Math.max(0, y + j)), k = i || j ? 1 : 2;
      s += height[Y * w + X] * k; n += k;
    }
    return s / n;
  };
  mask.each((x, y) => {
    const gx = (H(x + 1, y) - H(x - 1, y)) / 2, gy = (H(x, y + 1) - H(x, y - 1)) / 2, l = Math.hypot(gx, gy, 1);
    const v = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / l;
    out[y * w + x] = Math.max(0, Math.min(levels - 1, Math.floor((v * 0.62 + 0.36 + bias) * levels)));
  });
  return out;
}

// Paints a mask with a color ramp: ramp[0] is the outline, ramp[1..] run dark to light.
export function paint(canvas, mask, colors, { outline = true, ...opts } = {}) {
  const box = cut(mask); if (!box) return;
  const { m, x0, y0 } = box, s = shade(m, { levels: colors.length - 1, ...opts });
  if (outline) m.grow(1).minus(m).each((x, y) => canvas.set(x + x0, y + y0, colors[0]));
  m.each((x, y) => canvas.set(x + x0, y + y0, colors[1 + s[y * m.w + x]]));
}
// Only the part of a mask with something in it, and two empty pixels around it where there is room. Most shapes are small, so that is much less work.
function cut(mask) {
  const { w, h, d } = mask, first = d.indexOf(1); if (first < 0) return null;
  const ya = Math.floor(first / w), yb = Math.floor(d.lastIndexOf(1) / w); let xa = w, xb = 0;
  for (let y = ya; y <= yb; y++) { const at = y * w; for (let x = 0; x < xa; x++) if (d[at + x]) xa = x; for (let x = w - 1; x > xb; x--) if (d[at + x]) xb = x; }
  const x0 = Math.max(0, xa - 2), y0 = Math.max(0, ya - 2), x1 = Math.min(w, xb + 3), y1 = Math.min(h, yb + 3), m = new Mask(x1 - x0, y1 - y0);
  for (let y = y0; y < y1; y++) m.d.set(d.subarray(y * w + x0, y * w + x1), (y - y0) * m.w);
  return { m, x0, y0 };
}

// Repeatable pseudo-random number for a pixel, so textures never flicker between redraws.
export function noise(x, y, seed = 0) {
  let n = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
