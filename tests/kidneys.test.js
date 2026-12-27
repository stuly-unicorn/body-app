// The kidney pictures: every level is different, they are complete, and nothing blinks. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { draw, FW, FH } from '../art/fine/kidneys.js';
import { LOWEST, TOP } from '../js/kidneys-rules.js';

const light = (v) => (v < 0 ? 0 : ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255);
const far = (a, b) => Math.max(Math.abs((a >> 16) - (b >> 16)), Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)), Math.abs((a & 255) - (b & 255)));
const differ = (a, b, by) => a.data.reduce((n, v, i) => n + (far(v, b.data[i]) > by), 0);

test('each of the 37 levels clearly changes the picture', () => {
  let last = draw(LOWEST); for (let l = LOWEST + 1; l <= TOP; l++) { const now = draw(l), n = differ(last, now, 40); assert.ok(n > 250, `level ${l}: ${n} pixels`); last = now; }
});

test('the picture is complete, always the same, and draws between two levels too', () => {
  for (const l of [-12, -5.5, -0.4, 0, 3.3, 8, 16.5, 18.6, 22.4, 24]) { const a = draw(l, { t: 0.3 }); assert.deepEqual([a.w, a.h], [FW, FH]); assert.ok(a.data.every((v) => Number.isInteger(v) && v >= -1 && v <= 0xffffff), `level ${l}`); assert.deepEqual(a.data, draw(l, { t: 0.3 }).data); }
});

test('nothing blinks: no large part jumps in brightness from one frame to the next, and the loop has no seam', () => {
  for (const l of [-12, -6, 0, 12, 24]) { const f = Array.from({ length: 30 }, (_, i) => draw(l, { t: i / 30 }));
    f.forEach((c, i) => { const b = f[(i + 1) % 30], n = c.data.reduce((k, v, j) => k + (Math.abs(light(v) - light(b.data[j])) > 0.2), 0); assert.ok(n < FW * FH * 0.04, `level ${l}, frame ${i}: ${n} pixels`); }); }
});
