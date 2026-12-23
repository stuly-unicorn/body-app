// Checks every close-up picture: each healing step must be visible, repeatable and quick to draw.
// Run one with: ART=shoulders node --test tests/art.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { W, H } from '../art/tissue.js';

const all = readdirSync(new URL('../art/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => f.replace('.js', '')).filter((f) => !['pixel', 'tissue', 'body', 'lungs'].includes(f));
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
function speedCheck(name, { draw }) {
  test(`${name}: fast enough to animate`, () => {
    draw(3); draw(9); draw(20);
    const t = performance.now(); let n = 0;
    for (let s = 0.25; s < 24; s += 0.8) { draw(s); n++; }
    const each = (performance.now() - t) / n;
    assert.ok(each < 25, `${each.toFixed(1)} ms per frame, should be under 25`);
  });
}

if (ART) {
  const art = await import(`../art/${ART}.js`);
  pictureChecks(ART, art);
  if (!SKIP_SPEED) speedCheck(ART, art);
} else {
  // All sections: picture checks side by side in their own processes, then speed one at a time so the timing is fair.
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  await test('every close-up picture', { concurrency: Math.max(1, availableParallelism() - 2) }, (t) => Promise.all(all.map((name) => t.test(name, () => new Promise((resolve, reject) => {
    execFile(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...env, ART: name, SKIP_SPEED: '1' } }, (err, out) => (err ? reject(new Error(out.slice(-1500))) : resolve()));
  })))));
  for (const name of all) speedCheck(name, await import(`../art/${name}.js`));
}
