// The pictures of the brain. Run with: node --test tests/brain-art.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Brain from '../js/brain-rules.js';
import * as Art from '../art/brain.js';
import * as Neuron from '../art/neuron.js';
import { drawNerves, wave } from '../art/nerves.js';
import { drawBody, stepColors } from '../art/body.js';
import { glowing } from '../art/scan.js';
import { REGIONS } from '../data/brain.js';

const look = (n) => Brain.regionsAt(n * 6);
const far = (a, b) => Math.abs((a >> 16) - (b >> 16)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs((a & 255) - (b & 255));
const changed = (a, b, least = 0) => a.data.reduce((n, v, i) => n + (v !== b.data[i] && (v < 0 || b.data[i] < 0 || far(v, b.data[i]) > least)), 0);
const light = (c) => c.data.reduce((sum, v) => sum + (v < 0 ? 0 : (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11), 0) / c.data.length;
test('every finished region changes the brain clearly, and the last one the most', () => {
  let last = Art.draw(look(0)); const steps = [];
  for (let n = 1; n <= 8; n++) { const pic = Art.draw(look(n)); if (n === 8) last = Art.draw(look(7), { sharp: true }); steps.push(changed(pic, last, 90) / (pic.k ?? 1) ** 2); last = pic; }
  steps.forEach((n, i) => assert.ok(n > 1500, `${REGIONS[i].name} only changes ${n} pixels`)); assert.equal(Math.max(...steps), steps[7]);
});

test('each of the 48 neurons can be seen in the brain, and grows a little at a time', () => {
  const weak = []; let last = Art.draw(Brain.regionsAt(0));
  for (let n = 1; n <= 48; n++) { const pic = Art.draw(Brain.regionsAt(n), { sharp: n === 48 }); if (n === 48) last = Art.draw(Brain.regionsAt(47), { sharp: true }); const d = changed(pic, last, 60); if (d < 200) weak.push(`${n}: ${d}`); last = pic; }
  assert.deepEqual(weak, []);
  for (const n of [1, 12, 30, 48]) { const at = [0, 0.4, 0.5, 0.8, 1].map((p) => Neuron.draw(Brain.neuron(n, p))); at.slice(1).forEach((c, i) => assert.ok(changed(c, at[i], 40) > 150, `neuron ${n}, part ${i}: ${changed(c, at[i], 40)}`)); }
});

test('neurons side by side do not all look the same', () => { for (let r = 0; r < 8; r++) assert.ok(new Set(Brain.regionsAt(48)[r].neurons.map((c) => JSON.stringify(c.parts[0].shine))).size === 6); });

test('the size is right and the same picture always comes out', () => {
  for (const n of [0, 3, 8]) { const a = Art.draw(look(n), { t: 0.4, focus: 2 }); const k = n === 8 ? 2 : 1; assert.deepEqual([a.w, a.h], [Art.W * k, Art.H * k]); Art.draw(look(5)); assert.equal(changed(a, Art.draw(look(n), { t: 0.4, focus: 2 })), 0); }
});

test('everything loops without a jump and never flashes', () => {
  const shows = { start: (t) => Art.draw(look(0), { t }), one: (t) => Art.draw(look(1), { t }), four: (t) => Art.draw(look(4), { t }), seven: (t) => Art.draw(look(7), { t }), all: (t) => Art.draw(look(8), { t }), neuron: (t) => Neuron.draw(Brain.neuron(5), { t }), pearl: (t) => Neuron.draw(Brain.neuron(12), { t }) };
  for (const [name, show] of Object.entries(shows)) {
    const frames = Array.from({ length: 24 }, (_, i) => show(i / 24)), moves = frames.map((f, i) => changed(f, frames[(i + 1) % 24], 30)), lights = frames.map(light);
    assert.ok(moves[23] < Math.max(...moves.slice(0, 23)) * 1.25 + 200, `${name} jumps at the end of its loop: ${moves}`); assert.ok(Math.max(...moves) < frames[0].data.length * 0.2, `${name} changes too much at once: ${Math.max(...moves)}`);
    lights.forEach((v, i) => assert.ok(Math.abs(v - lights[(i + 1) % 24]) < 3, `${name} flashes`));
  }
});

test('every neuron has its own place inside its region, and can be tapped', () => {
  const list = look(8), spots = [];
  for (const r of list) for (const c of r.neurons) { const [x, y] = Art.spotOf(r.region, c.spot); assert.ok(Art.AREAS[r.region - 1].has(x, y), `neuron ${c.id}`); spots.push([x, y]); assert.equal(Art.hit(list, x, y), c.id); }
  spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 7, `${a} and ${b} are too close`)));
  assert.equal(Art.hit(list, 5, 355), null); assert.equal(Art.regionAt(5, 355), 0); assert.equal(Art.regionAt(60, 100), 7); assert.equal(Art.regionAt(280, 150), 3);
});

test('the zoom starts at one neuron and ends at the whole brain', () => { const pic = Art.draw(look(7)); assert.ok(changed(Art.farther(pic, [60, 100], 0), pic) > 20000); assert.equal(Art.farther(pic, [60, 100], 1), pic); });

test('finished regions send light down the body, and nothing else changes it', () => {
  const body = () => glowing(drawBody('front', () => stepColors(12)), 8), plain = body();
  assert.equal(changed(drawNerves(body(), 1, []), plain), 0);
  const running = (list) => changed(drawNerves(body(), 1, list), drawNerves(body(), 1, list, { moving: false }), 60), few = running([1]), many = running([1, 2, 3, 4, 5, 6, 7, 8]); assert.ok(few > 15 && many > few * 3, `${few}, ${many}`);
  assert.equal(changed(drawNerves(body(), 1, [1, 2], { moving: false }), drawNerves(body(), 9, [1, 2], { moving: false })), 0); // Reduce Motion: it stands still
  assert.equal(changed(wave(body(), -0.2), plain), 0); assert.ok(changed(wave(body(), 0.5), plain) > 500); assert.equal(changed(wave(body(), 1.2), plain), 0);
});

test('the finished brain is twice as sharp, and the currents spread out to it step by step', () => {
  const list = look(8), at = (p) => Art.draw(list.map((s) => (s.region === 8 ? { ...s, lit: p } : s)), { sharp: true }), done = Art.draw(list), pics = [0, 0.3, 0.6, 1].map(at), left = pics.map((c) => changed(c, done));
  for (const c of pics) assert.deepEqual([c.w, c.h, c.k], [Art.W * 2, Art.H * 2, 2]);
  assert.ok(left[0] > left[1] && left[1] > left[2] && left[2] > 0 && left[3] === 0, `${left}`);
  assert.ok(Art.farther(done, [60, 100], 0.5).w === done.w);
});

test('the wave of light stays on the body and leaves the room behind it alone', () => {
  const plain = drawBody('front', () => stepColors(24)), lit = wave(drawBody('front', () => stepColors(24)), 0.5);
  assert.ok(changed(lit, plain) > 300); plain.data.forEach((v, i) => { if (v < 0) assert.equal(lit.data[i], v); });
});
