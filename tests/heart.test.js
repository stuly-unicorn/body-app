// The heart pictures: every point shows, the artery only ever gets narrower, and nothing blinks.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Whole from '../art/heart.js';
import * as Artery from '../art/artery.js';
import { drawTableHeart } from '../art/table.js';
import { HEART_STAGES, FOODS } from '../data/heart.js';
import { FULL, KINDS, STAGE_COUNT } from '../js/heart-rules.js';

const light = (v) => (v < 0 ? 0 : ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255);
const differ = (a, b, by = 0.04) => a.data.reduce((n, v, i) => n + (Math.abs(light(v) - light(b.data[i])) > by), 0);

test('each of the 105 points changes the artery', () => {
  let last = Artery.draw(0); for (let i = 1; i <= FULL; i++) { const now = Artery.draw(i / FULL); assert.ok(differ(last, now) > 60, `point ${i}: ${differ(last, now)} pixels`); last = now; }
});
test('every step changes the heart from the outside too', () => { let last = Whole.draw(0); for (let i = 1; i <= 7; i++) { const now = Whole.draw(i / 7); assert.ok(differ(last, now) > 60, `step ${i}: ${differ(last, now)}`); last = now; } });

test('the opening only gets narrower, slowly at first because the wall gives way', () => {
  const n = Array.from({ length: FULL + 1 }, (_, i) => Artery.narrowing(i / FULL)); for (let i = 1; i < n.length; i++) assert.ok(n[i] >= n[i - 1] - 0.012, `${i}`);
  assert.equal(n[0], 0); assert.ok(n[45] < 0.15 && n[90] > 0.5 && n[104] > 0.7 && n[104] < 0.95); assert.equal(n[FULL], 1);
});

test('the pictures are complete, always the same, and loop without a seam', () => {
  for (const art of [Whole, Artery]) for (const part of [0, 0.4, 0.8, 1]) { const a = art.draw(part, { t: 0.3 }), b = art.draw(part, { t: 0.3 }); assert.deepEqual([a.w, a.h], [Whole.W, Whole.H]); assert.ok(a.data.every((v) => Number.isInteger(v) && v >= -1 && v <= 0xffffff)); assert.deepEqual(a.data, b.data);
    assert.ok(differ(art.draw(part, { t: 0 }), art.draw(part, { t: 1 })) < 40); }
});

test('nothing blinks: no large part of the picture jumps in brightness from one frame to the next', () => {
  const calm = (frames, name) => { for (let i = 1; i < frames.length; i++) { const n = differ(frames[i], frames[i - 1], 0.25); assert.ok(n < Whole.W * Whole.H * 0.09, `${name}, frame ${i}: ${n} pixels`); const a = [frames[i], frames[i - 1]].map((f) => f.data.reduce((s, v) => s + light(v), 0) / f.data.length); assert.ok(Math.abs(a[0] - a[1]) < 0.02, `${name}, frame ${i}: all of it`); } };
  for (const part of [0, 0.5, 1]) { calm(Array.from({ length: 49 }, (_, i) => Whole.draw(part, { t: i / 48 })), 'heart'); calm(Array.from({ length: 61 }, (_, i) => Artery.draw(part, { t: i / 60 })), 'artery'); }
  calm(Array.from({ length: 60 }, (_, i) => Artery.draw(0.5 + 0.04 * Math.round(i / 8) / 8, { t: i / 60, slug: i / 60, hit: 0.5 * Math.sin((i / 60) * Math.PI) })), 'a meal');
});

test('texts are complete, and the small heart keeps its shape', () => {
  assert.equal(HEART_STAGES.length, STAGE_COUNT); assert.equal(new Set(HEART_STAGES.map((s) => s.name)).size, STAGE_COUNT); assert.deepEqual(FOODS.map(([id]) => id), Object.keys(KINDS));
  for (const s of HEART_STAGES) assert.ok(s.name.length <= 20 && s.text.length > 20 && s.text.length < 100 && s.see.length > 20 && /^#[0-9a-f]{6}$/.test(s.color), s.name);
  const shape = (c) => c.data.map((v) => (v >= 0 ? 1 : 0)); for (const p of [0.2, 0.6, 1]) { assert.deepEqual(shape(drawTableHeart(p)), shape(drawTableHeart(0))); assert.notDeepEqual(drawTableHeart(p).data, drawTableHeart(0).data); }
});
