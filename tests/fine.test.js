// Checks for the fine pictures of the body sections. The fine lungs are in lungs.test.js. One section: ART=ankles node --test tests/fine.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { FW, FH } from '../art/fine/kit.js';
import { stepColors } from '../art/body.js';

const { ART, NODE_TEST_CONTEXT, ...env } = process.env, all = readdirSync(new URL('../art/fine/', import.meta.url)).filter((f) => f.endsWith('.js') && !['kit.js', 'lungs.js', 'kidneys.js'].includes(f)).map((f) => f.slice(0, -3));
// Without ART, every section is checked in a process of its own, a few side by side. The checks are the same either way.
if (!ART) await test('every detailed picture', { concurrency: Math.max(1, availableParallelism() >> 1) }, (t) => Promise.all(all.map((id) => t.test(id, () => new Promise((resolve, reject) => {
  execFile(process.execPath, ['--test-reporter=tap', fileURLToPath(import.meta.url)], { env: { ...env, ART: id }, maxBuffer: 1e8 }, (err, out) => (err || !/^# pass [1-9]/m.test(out) ? reject(new Error(out.slice(-3000))) : resolve()));
})))));
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) n++; return n; };
// The average light in blocks of 8 x 8 pixels, so moving details do not count as flashing.
const blocks = (c) => { const out = new Float32Array((FW >> 3) * (FH >> 3)); for (let i = 0; i < c.data.length; i++) out[((i / FW) >> 3) * (FW >> 3) + ((i % FW) >> 3)] += light(c.data[i]) / 64; return out; };
const light = (v) => (v < 0 ? 0 : ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255);

for (const id of ART ? ART.split(',') : []) {
  const art = await import(`../art/fine/${id}.js`);
  test(`${id}: every step draws, and each one changes something you can see`, () => {
    let before = null;
    for (let step = 0; step <= 48; step++) {
      const c = art.draw(step, { t: 0.1 }); assert.equal(c.w, FW); assert.equal(c.h, FH); assert.ok(c.data.every((v) => Number.isInteger(v) && v >= -1 && v <= 0xffffff), `step ${step} has a broken color`);
      if (before) { const n = differ(before, c), least = step <= 24 ? 160 : 400; assert.ok(n >= least, `step ${step} changes only ${n} pixels, it needs ${least}`); } before = c;
    }
  });
  test(`${id}: steps in between are drawn too, and nothing depends on what was drawn before`, () => {
    for (const s of [0.4, 4.5, 5.5, 8.3, 11.7, 17.5, 20.5, 22.6, 23.4]) assert.equal(art.draw(s).w, FW); const a = art.draw(5, { t: 0.3 }); art.draw(20); art.draw(40); art.draw(0.5); art.draw(12); art.draw(48); art.draw(30); assert.equal(differ(a, art.draw(5, { t: 0.3 })), 0);
  });
  test(`${id}: something always moves, and the loop has no seam`, () => {
    for (const s of [0, 12, 24, 30, 36, 42, 47, 48]) { const n = differ(art.draw(s, { t: 0 }), art.draw(s, { t: 0.5 })); assert.ok(n >= 60, `step ${s}: only ${n} pixels move`); const seam = differ(art.draw(s, { t: 0 }), art.draw(s, { t: 1 })); assert.ok(seam <= 12, `step ${s}: the loop jumps, ${seam} pixels`); }
  });
  test(`${id}: no flashing`, () => {
    for (const s of [0, 24, 47, 48]) { let before = blocks(art.draw(s, { t: 23 / 24 })); for (let f = 0; f < 24; f++) { const now = blocks(art.draw(s, { t: f / 24 })); let big = 0, sum = 0; now.forEach((v, i) => { sum += v - before[i]; if (Math.abs(v - before[i]) > 0.2) big++; }); assert.ok(big <= now.length * 0.02, `step ${s}, frame ${f}: ${big} of ${now.length} blocks flash`); assert.ok(Math.abs(sum) / now.length < 0.015, `step ${s}, frame ${f}: the whole picture flashes`); before = now; } }
  });
  test(`${id}: every step says where its change happens`, () => {
    for (let step = 1; step <= 48; step++) { const f = art.focus(step); assert.ok(['cool', 'knit', 'gold', 'free', 'move', 'color', 'power'].includes(f.kind)); assert.ok(f.points.length && f.points.every(([x, y]) => x >= 0 && y >= 0 && x < FW && y < FH), `step ${step}`); }
  });
  test(`${id}: the muscle picture fills the same outline as the X-ray`, () => {
    for (const s of [0, 6, 24]) { const a = art.draw(s, { t: 0 }), b = art.surface(s, stepColors(s)); let n = 0; for (let i = 0; i < a.data.length; i++) if (a.data[i] < 0 !== b.data[i] < 0) n++; assert.ok(n < 40, `step ${s}: ${n} pixels differ`); }
  });
}
