// The pictures and texts of the gut. Run with: node --test tests/gut.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { draw, W, H, HEAL } from '../art/gut.js';
import { STEP_TEXT, TAG_NAMES, MICRO, PARTS, gutColor } from '../data/gut.js';
import * as Lining from '../art/gut-villi.js';
import * as Cell from '../art/gut-brush.js';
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

test('both microscope views grow with the gut, loop and never flash', () => {
  for (const [name, View] of [['lining', Lining], ['cell', Cell]]) {
    let last = View.draw(0); for (const step of [4, 8, 12, 16, 20, 24, 30, 36, 42, 48]) { const pic = View.draw(step), n = changed(pic, last, 40); assert.deepEqual([pic.w, pic.h], [W, H]); assert.ok(!pic.data.includes(-1)); assert.ok(n > 1200, `${name} up to step ${step}: only ${n} pixels change`); last = pic; }
    for (const step of [0, 24, 48]) { const frames = Array.from({ length: 24 }, (_, i) => View.draw(step, { t: i / 24, guests: [0, 1, 4] })), moves = frames.map((f, i) => changed(f, frames[(i + 1) % 24])); assert.ok(moves[23] < Math.max(...moves.slice(0, 23)) * 1.25 + 200, `${name} ${step} jumps`); assert.ok(Math.max(...moves) < W * H * 0.35); assert.equal(changed(View.draw(step, { t: 0 }), View.draw(step, { t: 1 })), 0, `${name} ${step} does not close its loop`); }
  }
});

test('a healthier lining absorbs more, and never less than the step before', () => {
  for (const step of all) { assert.ok(Lining.caught(step) >= Lining.caught(step - 1)); assert.ok(Cell.PUMPS(step) >= Cell.PUMPS(step - 1)); assert.ok(Cell.DOORS(step) >= Cell.DOORS(step - 1)); }
  assert.ok(Lining.caught(0) < Lining.MEAL / 5); assert.equal(Lining.caught(48), Lining.MEAL);
});

test('everything named under the microscope is in the picture', () => {
  for (const [name, View] of [['lining', Lining], ['cell', Cell]]) {
    assert.equal(MICRO[name][0][0], 0);
    for (const step of [0, ...all]) { const at = View.parts(step); assert.deepEqual(Object.keys(at).sort(), PARTS[name].map(([id]) => id).sort()); for (const [id, [x, y]] of Object.entries(at)) assert.ok(x > 14 && x < 316 && y > 4 && y < H - 4, `${name} ${id} at step ${step}: ${x}, ${y}`); }
  }
});

test('every point brings in a microbe right away, and every kind of food its own', () => {
  assert.equal(new Set([undefined, ...TAGS].map(kindOf)).size, 4); assert.deepEqual(Object.keys(TAG_NAMES), TAGS);
  let before = draw(10); for (let n = 1; n <= 8; n++) { const pic = drawGuests(draw(10), Array.from({ length: n }, (_, i) => kindOf(TAGS[i % 3])), 0); assert.ok(changed(pic, before, 40) > 30, `point ${n}`); before = pic; }
  assert.ok(changed(Lining.draw(10, { guests: [1] }), Lining.draw(10), 40) > 30); assert.equal(changed(drawGuests(draw(10), [], 0), draw(10)), 0);
});

test('zooming in starts at one picture and ends at the next', () => { const a = draw(30), b = Lining.draw(30); assert.equal(Lining.zoom(a, b, 0, [166, 172]), a); assert.equal(Lining.zoom(a, b, 1, [166, 172]), b); assert.ok(changed(Lining.zoom(a, b, 0.5, [166, 172]), a) > 5000); });
test('all 48 cells have a color', () => { for (const step of all) assert.match(gutColor(step), /^#[0-9a-f]{6}$/); });
