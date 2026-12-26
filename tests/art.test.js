// Checks every close-up picture: each healing step must be visible, repeatable and quick to draw.
// Run one with: ART=shoulders node --test tests/art.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { W, H } from '../art/tissue.js';
import { SECTIONS } from '../data/sections.js';
import { stepColors } from '../art/body.js';
import { glowing, scan, FILM } from '../art/scan.js';

const all = SECTIONS.map((s) => s.art);
const changed = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0);
const { ART, SKIP_SPEED } = process.env;

function pictureChecks(name, { draw, focus }) {
  test(`${name}: every healing step is a visible change`, () => {
    const weak = [];
    for (let s = 1; s <= 24; s++) { const n = changed(draw(s - 1), draw(s)); if (n < 60) weak.push(`step ${s}: ${n} pixels`); }
    assert.deepEqual(weak, []);
  });
  test(`${name}: the halfway frame of every step differs from both ends`, () => {
    for (let s = 1; s <= 24; s++) { const mid = draw(s - 0.5); assert.ok(changed(draw(s - 1), mid) > 8, `start of step ${s}`); assert.ok(changed(mid, draw(s)) > 8, `end of step ${s}`); }
  });
  test(`${name}: size, repeatability and focus points`, () => {
    for (let s = 1; s <= 24; s++) {
      const a = draw(s), f = focus(s);
      assert.deepEqual([a.w, a.h], [W, H]);
      assert.equal(changed(a, draw(s)), 0);
      assert.ok(['cool', 'knit', 'gold', 'free', 'move', 'color'].includes(f.kind));
      assert.ok(f.points.length && f.points.every(([x, y]) => x >= 0 && y >= 0 && x < W && y < H), `focus of step ${s}`);
    }
    for (const s of [25, 36, 48]) assert.equal(draw(s).w, W);
  });
}
// The muscle picture has to fit the X-ray exactly, or the scan sweep would make the leg jump.
function surfaceChecks(name, { draw, surface }) {
  test(`${name}: the muscle picture lines up with the X-ray at every step`, () => {
    for (let s = 0; s <= 24; s++) {
      const a = surface(s, stepColors(s)), b = draw(s), off = a.data.reduce((n, c, i) => n + ((c >= 0) !== (b.data[i] >= 0)), 0);
      assert.deepEqual([a.w, a.h], [W, H]);
      assert.ok(off <= 90, `step ${s}: ${off} pixels of the outline differ`);
      assert.ok(changed(a, b) > 3000, `step ${s}: the muscle picture looks like the X-ray`);
    }
    for (const s of [30, 48]) assert.ok(surface(s, stepColors(s)).data.every(Number.isInteger));
    assert.equal(changed(surface(9, stepColors(9)), surface(9, stepColors(9))), 0);
  });
}
// Other programs can only make drawing look slower, never faster, so the quickest of three rounds is the fairest measure.
function speedCheck(name, { draw }) {
  test(`${name}: fast enough to animate`, () => {
    let each = Infinity;
    for (let round = 0; round < 3 && each >= 25; round++) {
      draw(3); draw(9); draw(20);
      const t = performance.now(); let n = 0;
      for (let s = 0.25; s < 24; s += 0.8) { draw(s); n++; }
      each = Math.min(each, (performance.now() - t) / n);
    }
    assert.ok(each < 25, `${each.toFixed(1)} ms per frame, should be under 25`);
  });
}

if (ART) {
  const art = await import(`../art/${ART}.js`);
  pictureChecks(ART, art);
  surfaceChecks(ART, art);
  if (!SKIP_SPEED) speedCheck(ART, art);
} else {
  test('the glow keeps the picture itself, and the scan runs from muscle to X-ray', async () => {
    const { draw, surface } = await import('../art/calves.js'), pic = draw(24), lit = glowing(pic), muscle = glowing(surface(24, stepColors(24)));
    pic.data.forEach((c, i) => { if (c >= 0) assert.equal(lit.data[i], c); });
    assert.ok(lit.data.every((c) => c >= 0) && lit.data.some((c, i) => pic.data[i] < 0 && c !== FILM));
    assert.equal(changed(scan(muscle, lit, 0), muscle), 0); assert.equal(changed(scan(muscle, lit, 1), lit), 0);
    const half = scan(muscle, lit, 0.5), row = (c, y) => c.data.slice(y * W, (y + 1) * W);
    assert.deepEqual(row(half, 10), row(lit, 10)); assert.deepEqual(row(half, 140), row(muscle, 140));
  });
  // All sections: picture checks side by side in their own processes, then speed one at a time so the timing is fair.
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  await test('every close-up picture', { concurrency: Math.max(1, availableParallelism() - 2) }, (t) => Promise.all(all.map((name) => t.test(name, () => new Promise((resolve, reject) => {
    execFile(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...env, ART: name, SKIP_SPEED: '1' } }, (err, out) => (err ? reject(new Error(out.slice(-1500))) : resolve()));
  })))));
  for (const name of all) speedCheck(name, await import(`../art/${name}.js`));
}
