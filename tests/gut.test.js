// The pictures and texts of the gut. Run with: node --test tests/gut.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { draw, W, H, HEAL } from '../art/gut.js';
import { STEP_TEXT, TAG_NAMES, gutColor } from '../data/gut.js';
import * as Street from '../art/gut-street.js';
import { drawGuests, kindOf } from '../art/gut-guests.js';
import { TAGS } from '../js/gut-rules.js';

const STEPS = 48, all = Array.from({ length: STEPS }, (_, i) => i + 1);
const far = (a, b) => Math.abs((a >> 16) - (b >> 16)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs((a & 255) - (b & 255));
const changed = (a, b, least = 0) => a.data.reduce((n, v, i) => n + (v !== b.data[i] && (v < 0 || b.data[i] < 0 || far(v, b.data[i]) > least)), 0);

test('all 48 steps have their own short line of text', () => {
  assert.equal(STEP_TEXT.length, STEPS);
  assert.equal(new Set(STEP_TEXT).size, STEPS);
  for (const line of STEP_TEXT) { assert.ok(line.length <= 48, `too long: ${line}`); assert.match(line, /^[A-Z]/); assert.doesNotMatch(line, /[.;!]$| - |—|–/, line); }
  assert.match(STEP_TEXT[HEAL - 1], /^City founded: /);
  assert.match(STEP_TEXT[STEPS - 1], /^Full power: /);
});

test('every step is easy to tell from the one before', () => {
  let last = draw(0);
  for (const step of all) { const pic = draw(step), n = changed(pic, last, 90); assert.ok(n >= 3500, `step ${step} only changes ${n} pixels clearly`); last = pic; }
});

test('the size is right and the same picture always comes out', () => {
  for (const step of [0, 12, 24, 36, 48]) { const pic = draw(step, { t: 0.4 }); assert.deepEqual([pic.w, pic.h], [W, H]); assert.equal(changed(pic, draw(step, { t: 0.4 })), 0); }
});

test('the moving parts loop without a jump and never flash the whole picture', () => {
  for (const step of [1, 16, 24, 30, 43, 48]) {
    const frames = Array.from({ length: 24 }, (_, i) => draw(step, { t: i / 24 })), moves = frames.map((f, i) => changed(f, frames[(i + 1) % 24]));
    const light = frames.map((f) => f.data.reduce((sum, v) => sum + (v < 0 ? 0 : (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11), 0) / f.data.length);
    assert.ok(moves[23] < Math.max(...moves.slice(0, 23)) * 1.25 + 200, `step ${step} jumps at the end of its loop`);
    assert.ok(Math.max(...moves) < W * H * 0.35, `step ${step} changes too much at once`);
    light.forEach((v, i) => assert.ok(Math.abs(v - light[(i + 1) % 24]) < 8, `step ${step} flashes`));
  }
});

test('steps in between draw too, for the upgrade animation', () => { for (const step of [0.5, 8.3, 16.6, 23.5, 28.5, 33.2, 37.7, 44.4, 47.9]) assert.equal(draw(step).data.length, W * H); });
test('nothing is drawn beyond step 48 or before step 0 that breaks', () => { assert.equal(changed(draw(48), draw(49)), 0); assert.equal(changed(draw(0), draw(-1)), 0); });

test('the microscope view grows with the gut, loops and never flashes', () => {
  let last = Street.draw(0); for (const step of [8, 16, 20, 24, 27, 30, 35, 38, 42, 45, 48]) { const pic = Street.draw(step), n = changed(pic, last, 60); assert.ok(n > 1200, `up to step ${step} only ${n} pixels change`); last = pic; }
  for (const step of [3, 24, 48]) { const frames = Array.from({ length: 24 }, (_, i) => Street.draw(step, { t: i / 24, guests: [0, 1, 4] })), moves = frames.map((f, i) => changed(f, frames[(i + 1) % 24])); assert.ok(moves[23] < Math.max(...moves.slice(0, 23)) * 1.25 + 200, `step ${step} jumps`); assert.ok(Math.max(...moves) < W * H * 0.35); }
});

test('every point brings in a microbe right away, and every kind of food its own', () => {
  assert.equal(new Set([undefined, ...TAGS].map(kindOf)).size, 4); assert.deepEqual(Object.keys(TAG_NAMES), TAGS);
  let before = draw(10); for (let n = 1; n <= 8; n++) { const pic = drawGuests(draw(10), Array.from({ length: n }, (_, i) => kindOf(TAGS[i % 3])), 0); assert.ok(changed(pic, before, 40) > 30, `point ${n}`); before = pic; }
  assert.ok(changed(Street.draw(10, { guests: [1] }), Street.draw(10), 40) > 60); assert.equal(changed(drawGuests(draw(10), [], 0), draw(10)), 0);
});

test('zooming in starts at the gut and ends at the street', () => { const a = draw(30), b = Street.draw(30); assert.equal(Street.zoom(a, b, 0), a); assert.equal(Street.zoom(a, b, 1), b); assert.ok(changed(Street.zoom(a, b, 0.5), a) > 5000); });
test('all 48 cells have a color', () => { for (const step of all) assert.match(gutColor(step), /^#[0-9a-f]{6}$/); });
