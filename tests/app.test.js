// Checks that the pieces fit together.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { appFiles, stamped } from '../tools/stamp.js';
import { SECTIONS, PARTS, sectionOf, sideOf } from '../data/sections.js';
import { bodyHit, bodyPlace, bodyArea, bodyOutline } from '../art/body.js';

const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');

test('every file the app needs is saved for offline use', () => {
  const files = appFiles(), needed = ['js', 'art', 'art/fine', 'art/moves', 'art/joints', 'data', 'data/steps'].flatMap((d) => readdirSync(new URL(`${d}/`, root)).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`));
  assert.deepEqual(needed.filter((f) => !files.includes(f)), []);
  for (const f of files) assert.ok(existsSync(new URL(f, root)), `${f} is listed but missing`);
});

test('the version stamp is up to date, so phones notice this change', () => {
  assert.equal(read('sw.js'), stamped(), 'Run: npm run stamp');
});

test('every section with a close-up has its picture', () => {
  for (const s of SECTIONS) if (s.art) assert.ok(existsSync(new URL(`art/${s.art}.js`, root)), s.id);
});

test('step texts are short, plain and complete', () => {
  for (const s of SECTIONS) for (const [i, t] of s.steps.entries()) assert.ok(typeof t === 'string' && t.length > 3 && t.length <= 60 && !t.endsWith('.'), `${s.id} step ${i + 1}: ${t}`);
});

test('every part can be tapped on the body map, on the correct side', () => {
  for (const part of PARTS) {
    const s = sectionOf(part), place = bodyPlace(s.view, s.id, sideOf(part));
    assert.ok(place, `${part} is not visible in its own view`);
    const hits = place.pixels.filter(([x, y]) => { const h = bodyHit(s.view, x, y); return h.section === s.id && h.side === sideOf(part); });
    assert.equal(hits.length, place.pixels.length, part);
    // Facing us, the right side is on the left. From behind it is on the right.
    if (s.paired) assert.equal(place.marker[0] < 56, (s.view === 'front') === (sideOf(part) === 'right'), part);
  }
});

test('every blinking dot sits on its own section', () => {
  for (const view of ['front', 'back']) for (const part of PARTS) {
    const s = sectionOf(part), side = sideOf(part), place = bodyPlace(view, s.id, side);
    if (!place) continue;
    const h = bodyHit(view, ...place.marker, 2);
    assert.ok(h && h.section === s.id && h.side === side, `${view} ${part}: the marker is on ${h?.section}`);
  }
});

test('the yellow outline goes all the way around every section you can tap', () => {
  for (const view of ['front', 'back']) for (const part of PARTS) {
    const s = sectionOf(part), side = sideOf(part), place = bodyPlace(view, s.id, side);
    if (!place) continue;
    const inside = new Set(bodyArea(view, s.id, side).map(([x, y]) => `${x},${y}`)), lines = bodyOutline(view, s.id, side), ends = new Map();
    assert.ok(place.pixels.every(([x, y]) => inside.has(`${x},${y}`)), `${view} ${part}: some of it is outside its outline`);
    for (const [x1, y1, x2, y2] of lines) for (const k of [`${x1},${y1}`, `${x2},${y2}`]) ends.set(k, (ends.get(k) ?? 0) + 1);
    assert.ok(lines.length > 3 && [...ends.values()].every((n) => n % 2 === 0), `${view} ${part}: the outline has a gap`);
  }
});

test('every titanium level has its own text and a clear, repeatable change', async () => {
  const { titanium, changes } = await import('../art/titanium.js'), differ = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0), ready = SECTIONS.filter((s) => s.titanium);
  assert.ok(ready.length >= 5);
  for (const s of ready) {
    assert.equal(new Set(s.titanium).size, 24, s.id);
    for (const t of s.titanium) assert.ok(t.length <= 48 && !t.endsWith('.'), t);
    const { draw } = await import(`../art/${s.art}.js`), at = (step) => (step > 24 && titanium[s.id] ? titanium[s.id](draw(24), step, { t: 0.1 }) : draw(step));
    let last = at(24);
    for (let step = 25; step <= 48; step++) { const now = at(step); assert.ok(differ(last, now) >= 100, `${s.id} titanium ${step - 24}: ${differ(last, now)} pixels`); assert.ok(changes(last, now).every(([x, y]) => x >= 0 && x < 148 && y >= 0 && y < 152)); last = now; }
    assert.equal(differ(at(48), at(48)), 0); assert.ok(last.data.every(Number.isInteger));
  }
});
