// Checks that the pieces fit together.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { SECTIONS, PARTS, sectionOf, sideOf } from '../data/sections.js';
import { bodyHit, bodyPlace } from '../art/body.js';

const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');

test('every file the app needs is saved for offline use', () => {
  const sw = read('sw.js'), files = new Function(`${sw.slice(sw.indexOf('const FILES'), sw.indexOf('self.addEventListener'))}; return FILES;`)();
  const needed = ['js', 'art', 'data', 'data/steps'].flatMap((d) => readdirSync(new URL(`${d}/`, root)).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`));
  assert.deepEqual(needed.filter((f) => !files.includes(f)), []);
  for (const f of files) assert.ok(existsSync(new URL(f, root)), `${f} is listed but missing`);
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
