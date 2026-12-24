// The liver pictures: they stay inside their frame, every drink shows, and nothing blinks. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { draw, harm, W, H, cellCount } from '../art/liver.js';
import { CELLS } from '../art/liver-shape.js';
import { drawLiverLogo } from '../art/liver-logo.js';
import { LIVER_STAGES, POURS, STANDARD_NAMES } from '../data/liver.js';
import { STANDARDS, inStandards } from '../js/liver-rules.js';

const light = (v) => (v < 0 ? 0 : ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255);
const differ = (a, b, by = 0.04) => a.data.reduce((n, v, i) => n + (Math.abs(light(v) - light(b.data[i])) > by || Math.abs((v & 255) - (b.data[i] & 255)) > 24), 0);

test('every one of 30 drinks changes the picture, and so does each one past the limit', () => {
  let last = draw(0);
  for (let i = 1; i <= 34; i++) { const now = draw(i / 30); assert.ok(differ(last, now) > 250, `drink ${i}: ${differ(last, now)} pixels`); last = now; }
});

test('half a drink of a large limit still shows', () => assert.ok(differ(draw(0), draw(0.5 / 100)) > 40));

test('the picture is complete and always the same', () => {
  for (const part of [0, 0.4, 1, 1.6]) {
    const a = draw(part, { t: 0.3, clear: 0.5 }), b = draw(part, { t: 0.3, clear: 0.5 });
    assert.deepEqual([a.w, a.h], [W, H]); assert.ok(a.data.every((v) => Number.isInteger(v) && v >= -1 && v <= 0xffffff)); assert.deepEqual(a.data, b.data);
  }
});

test('damage only ever grows, starts near the inlet and reaches every cell', () => {
  assert.ok(cellCount > 100 && cellCount < 260);
  for (const c of CELLS.values()) { let v = 0; assert.equal(harm(c, 0), 0); for (let p = 0; p <= 1.3; p += 0.05) { assert.ok(harm(c, p) >= v); v = harm(c, p); } assert.ok(harm(c, 1) > 2 && harm(c, 1.3) === 4); }
  const early = [...CELLS.values()].filter((c) => harm(c, 0.05) > 0), all = [...CELLS.values()], mean = (l) => l.reduce((n, c) => n + c.reach, 0) / l.length;
  assert.ok(early.length > 5 && mean(early) < mean(all) * 0.6);
});

test('it gets darker overall from untouched to past the limit', () => {
  const glow = [0, 0.7, 1, 1.35].map((p) => draw(p).data.reduce((n, v) => n + light(v), 0));
  assert.ok(glow[0] > glow[1] && glow[1] > glow[2] && glow[2] > glow[3], glow.join(' '));
});

test('nothing blinks: no large part of the picture jumps in brightness from one frame to the next', () => {
  const calm = (frames) => { for (let i = 1; i < frames.length; i++) { const n = frames[i].data.reduce((k, v, j) => k + (Math.abs(light(v) - light(frames[i - 1].data[j])) > 0.2), 0); assert.ok(n < W * H * 0.04, `frame ${i}: ${n} pixels`); } };
  for (const part of [0, 0.5, 1]) calm(Array.from({ length: 31 }, (_, i) => draw(part, { t: i / 30 })));
  calm(Array.from({ length: 50 }, (_, i) => { const sec = i / 14, k = Math.min(1, Math.max(0, (sec - 0.9) / 0.5)) * Math.min(1, Math.max(0, (3.6 - sec) / 1.3)); return draw(0.5, { t: (sec / 3.3) % 1, clear: 0, slug: sec < 1.5 ? sec / 1.5 : null, hit: { from: 0.4, to: 0.5, k: k * 0.45 } }); }));
});

test('texts and usual sizes are complete', () => {
  assert.equal(new Set(LIVER_STAGES.map((s) => s.name)).size, 10);
  for (const s of LIVER_STAGES) assert.ok(s.name.length <= 20 && s.text.length > 20 && s.text.length < 90 && /^#[0-9a-f]{6}$/.test(s.color), s.name);
  for (const g of STANDARDS) { assert.ok(STANDARD_NAMES[g]); for (const [, ml, percent] of POURS) { const n = inStandards(ml, percent, g); assert.ok(n >= 0.8 && n <= 2.5, `${ml} ml: ${n}`); } }
  assert.notDeepEqual(drawLiverLogo(0).data, drawLiverLogo(1).data);
});
