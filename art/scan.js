// The lab look: a soft blue glow around a picture, and the scan line that turns the muscle picture into the X-ray.
import { Canvas, Mask, depth, mix, hex } from './pixel.js';
import { BG } from './tissue.js';

export const FILM = BG;
const GLOW = hex('#2f9fe6'), BEAM = [hex('#ffffff'), hex('#a6ecff'), hex('#3cc4f0')], TRAIL = 22;

// 0 at the border of the picture, 1 a little further in, so light never stops at a hard edge.
const inside = (x, y, w, h, soft) => Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / soft);

// The light around a shape only depends on its outline, so the last few outlines are remembered. That keeps animations quick.
const lights = [], same = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
function lightAround(body, reach) {
  const known = lights.find((l) => l.reach === reach && same(l.d, body.d));
  if (known) return known.light;
  const { w, h } = body, away = depth(body.map((i) => !body.d[i]), reach), light = new Int32Array(w * h).fill(FILM), soft = Math.min(9, reach / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (body.d[i]) continue;
    // Soft, but in a few flat bands with a checkered edge between them, like the rest of the art.
    const near = Math.max(0, 1 - away[i] / reach) ** 1.7 * 7 * inside(x, y, w, h, soft), band = Math.floor(near) + (near % 1 > 0.5 && (x + y) % 2 ? 1 : 0);
    light[i] = mix(FILM, GLOW, (band / 7) * 0.5);
  }
  lights.unshift({ reach, d: body.d, light });
  if (lights.length > 6) lights.pop();
  return light;
}

// Puts a picture on the near-black film with soft light spilling out around it. Small loose dots do not glow.
export function glowing(pic, reach = 17) {
  if (!reach) return pic; // pictures that bring their own background
  const { w, h, data } = pic, out = new Canvas(w, h), body = new Mask(w, h); for (let i = 0; i < data.length; i++) if (data[i] >= 0 && data[i] !== FILM) body.d[i] = 1;
  const light = lightAround(body.shrink(1).grow(1), reach * (pic.k ?? 1)); out.k = pic.k; // k: how many times sharper than the other pictures
  for (let i = 0; i < data.length; i++) out.data[i] = body.d[i] ? data[i] : light[i];
  return out;
}

// One frame of the scan. p runs 0 to 1: the line enters at the top, and everything above it has become the X-ray.
// Both pictures should already be glowing().
export function scan(muscle, xray, p) {
  if (p <= 0) return muscle;
  if (p >= 1) return xray;
  const { w, h } = xray, out = new Canvas(w, h), at = Math.round(p * (h + TRAIL)) - 2;
  const lit = (v) => ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, d = at - y; // d: how far above the line this row is
    const side = Math.min(1, Math.min(x, w - 1 - x) / 12); // the line fades out at both ends
    let v = d >= 0 ? xray.data[i] : muscle.data[i];
    const shine = 0.25 + 0.75 * Math.min(1, lit(xray.data[i]) * 1.6); // pale things, such as bone, light up the most
    if (d > 1 && d < TRAIL) v = mix(v, BEAM[2], (1 - d / TRAIL) ** 1.8 * 0.75 * shine * side);
    else if (d === 0 || d === 1) v = mix(v, BEAM[d], (0.35 + 0.65 * shine) * side);
    else if (d < 0 && d > -4) v = mix(v, BEAM[2], (0.5 + d * 0.12) * shine * side);
    out.data[i] = v;
  }
  return out;
}
