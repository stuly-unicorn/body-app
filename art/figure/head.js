// The skull, and the bones that lie on top of the muscles: the spine behind.
// Back: the skull with its seams and the bump at the base, then 24 vertebrae that grow downward.
const whole = (half) => [...half, ...half.filter(([d]) => d > 0).map(([d, y]) => [-d, y]).reverse()]; // from the top to the bottom of the midline, plus its mirror image
const bone = (p, pts, round, tone = 0) => p.lump(pts, { kind: 'bone', round, tone });
const hole = (p, pts, tone = -0.8) => p.lump(pts, { kind: 'muscle', round: 1.2, tone }); // this gets darker than bone can be
const dark = (p, pts, width, k) => p.groove(pts, { width, k }), light = (p, pts, width, k) => p.ridge(pts, { width, k });
const zigzag = (p, pts, n, a) => p.curve(pts, false, n).map(([d, y], i) => [d + (i % 2 ? a : -a), y + (i % 3 ? a : -a) * 0.6]);

// A friendly little skull: a big round head, large round eyes with a sparkle, a tiny nose, chubby cheeks and a small smile.
export function front(p) {
  // Short round jaw, then the big round head that runs over into the cheeks.
  bone(p, whole([[0, 22], [5.6, 21.6], [6.3, 24], [5.9, 27], [4.6, 29.8], [2.4, 31.2], [0, 31.4]]), 3, -0.03);
  bone(p, whole([[0, 5.6], [4, 6.2], [7.4, 8.4], [9.5, 11.8], [10.1, 15.8], [9.7, 19.4], [8.5, 22.2], [6.6, 23.8], [4.4, 24.4], [2, 24.3], [0, 24.4]]), 8, 0.06);
  dark(p, [[6.2, 24.4], [4.4, 25], [2.2, 24.9]], 0.5, 0.16); // soft shadow of the cheeks on the jaw
  // Eyes: large and round, a little lower than the middle of the head, with a light rim below.
  hole(p, [[5, 13.5], [7, 14.2], [8, 16.2], [7.8, 18.6], [6.4, 20.4], [4.4, 20.7], [2.6, 19.4], [1.9, 17.2], [2.5, 14.9], [3.6, 13.8]]);
  light(p, [[2.4, 19.6], [4.3, 21.1], [6.6, 20.8], [8.1, 18.9]], 0.4, 0.5);
  const glint = p.side < 0 ? 5.9 : 4; // the sparkle is at the upper left in both eyes
  p.lump([[glint - 0.8, 15.9], [glint, 15], [glint + 0.8, 15.9], [glint, 16.8]], { kind: 'bone', round: 0.4, tone: 0.5 });
  p.lump([[glint + (p.side < 0 ? -1.7 : 1.7) - 0.35, 18.6], [glint + (p.side < 0 ? -1.7 : 1.7), 18.2], [glint + (p.side < 0 ? -1.7 : 1.7) + 0.35, 18.6], [glint + (p.side < 0 ? -1.7 : 1.7), 19]], { kind: 'bone', round: 0.4, tone: 0.1 });
  // Nose: a tiny heart upside down.
  hole(p, [[0, 20.2], [0.5, 20.7], [1.15, 21.8], [0.9, 22.5], [0.35, 22.4], [0, 22]]);
  // A small smile with round little teeth.
  hole(p, whole([[0, 25.5], [2, 25.3], [3.9, 24.7], [4.3, 25.1], [3.6, 26.6], [2, 27.7], [0, 28]]));
  for (const [x, w, y] of [[0.12, 1.15, 25.5], [1.42, 1.1, 25.3], [2.65, 0.95, 24.95]]) p.lump([[x, y], [x + w, y - 0.1], [x + w, y + 1.2], [x + w * 0.5, y + 1.55], [x, y + 1.25]], { kind: 'bone', round: 0.5, tone: 0.22 });
  dark(p, [[4, 24.2], [4.7, 24.6], [4.7, 25.3]], 0.35, 0.45); // the corner of the smile
  // One small seam on the forehead.
  dark(p, zigzag(p, [[6.6, 8.6], [6.2, 10.2], [7, 11.4]], 4, 0.14), 0.3, p.side > 0 ? 0.4 : 0);
}

// Top and height of every vertebra: 7 in the neck, 12 in the chest, 5 in the lower back.
const SPINE = (() => { const h = Array.from({ length: 24 }, (_, i) => (i < 7 ? 1.9 + i * 0.07 : i < 19 ? 2.5 + (i - 7) * 0.11 : 4 + (i - 19) * 0.12)), all = h.reduce((a, b) => a + b); let y = 31; return h.map((v) => { const q = (v * 75) / all; y += q; return [y - q, q]; }); })();
export function back(p) {
  // Mastoid, the knob behind the ear, then the skull.
  bone(p, [[5.4, 23], [7.4, 21.6], [8, 24], [7.2, 26.6], [6.2, 27.2], [5.2, 25.6]], 1.3, -0.06);
  bone(p, whole([[0, 6], [3.8, 6.7], [7.2, 9], [9.3, 12.8], [9.5, 16.6], [8.6, 20.6], [6.9, 24], [5.2, 26.8], [2.8, 28.8], [0, 29.4]]), 9.5, 0.05);
  // Seams: down the middle, then a branch to each side.
  const middle = zigzag(p, [[0, 6.6], [0, 10], [0, 14.2]], 6, 0.24).map(([d, y]) => [d * p.side, y]), branch = zigzag(p, [[0, 14.2], [3, 15.9], [5.8, 18.3], [8, 21.2]], 6, 0.27);
  for (const c of [middle, branch]) { light(p, c.map(([d, y]) => [d, y + 0.4]), 0.35, 0.3); dark(p, c, 0.4, 0.62); }
  dark(p, zigzag(p, [[8, 21.2], [8.6, 19], [9.3, 17.6]], 4, 0.15), 0.35, 0.5);
  // The two neck lines, the bump and the crest under it.
  dark(p, [[1, 24.3], [3.2, 23.5], [5.6, 23.9], [7, 23.2]], 0.9, 0.24); light(p, [[1, 23.5], [3.2, 22.7], [5.6, 23.1], [7, 22.4]], 0.5, 0.35);
  dark(p, [[0.6, 26.4], [2.6, 26.1], [4.8, 26.4]], 0.7, 0.24);
  bone(p, whole([[0, 22.2], [0.9, 22.6], [1.3, 23.5], [0.7, 24.5], [0, 25]]), 1.2, 0.05); light(p, [[0, 25], [0, 27.6]], 0.6, 0.16);
  // Spine, from the bottom up, so every spine lies over the vertebra below.
  dark(p, [[0, 30], [0, 60], [0, 106]], 2.4, 0.55);
  for (let i = 23; i >= 0; i--) {
    const [y, h] = SPINE[i], w = 1 + i * 0.026, low = i > 18, top = i === 6 ? 0.2 : 0, c = (low ? 0.62 : 0.42 + i * 0.008) + top;
    bone(p, whole([[0, y + h * 0.08], [w * 0.55, y], [w, y + h * 0.2], [w * 0.95, y + h * 0.42], [w * 0.6, y + h * 0.52], [w * 0.72, y + h * 0.74], [0, y + h * 0.8]]), 0.7, -0.16);
    bone(p, whole(low ? [[0, y + h * 0.16], [c * 0.7, y + h * 0.22], [c, y + h * 0.6], [c * 0.9, y + h * 0.9], [0, y + h * 0.98]] : [[0, y + h * 0.1], [c * 0.7, y + h * 0.2], [c, y + h * 0.7], [c * 0.6, y + h * 1.02], [0, y + h * 1.1]]), 0.7, 0.1);
  }
}
