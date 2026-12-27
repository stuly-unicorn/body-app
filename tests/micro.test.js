// The microscope views of the liver, the kidneys and the lungs. Run with: node --test tests/micro.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Lobule from '../art/liver-lobule.js';
import * as Nephron from '../art/nephron.js';
import * as Cell from '../art/tubule-cell.js';
import * as Airways from '../art/airways.js';
import * as Alveolus from '../art/alveolus.js';
import { MICRO as LUNG_MICRO, PARTS as LUNG_PARTS } from '../data/lungs.js';
import * as Liver from '../art/liver.js';
import { FW, FH } from '../art/fine/kidneys.js';
import { lens } from '../art/micro-kit.js';
import { LOBULE, LOBULE_PARTS } from '../data/liver.js';
import { MICRO, PARTS } from '../data/kidneys.js';
import { LOWEST, TOP } from '../js/kidneys-rules.js';

const light = (v) => ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255;
const jump = (a, b, by) => a.data.reduce((n, v, i) => n + (Math.abs(light(v) - light(b.data[i])) > by), 0);
const VIEWS = [['lobule', Lobule, [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1], Liver.W, Liver.H], ['nephron', Nephron, [-12, -9, -6, -3, 0, 6, 12, 18, 24], FW, FH], ['cell', Cell, [-12, -9, -6, -3, 0, 6, 12, 18, 24], FW, FH], ['airways', Airways, [0, 8, 16, 24], Airways.W, Airways.H], ['alveolus', Alveolus, [0, 8, 16, 24], Airways.W, Airways.H]];

for (const [name, View, steps, w, h] of VIEWS) {
  test(`${name}: every stage looks different, fills the picture, and is always drawn the same way`, () => {
    let last = null; for (const s of steps) { const pic = View.draw(s, { t: 0.4 }); assert.deepEqual([pic.w, pic.h], [w, h]); assert.ok(pic.data.every((v) => Number.isInteger(v) && v >= 0 && v <= 0xffffff), `${s}`); if (last) assert.ok(jump(pic, last, 0.05) > 600, `${s}: ${jump(pic, last, 0.05)}`); last = pic; }
    View.draw(steps[0]); assert.deepEqual(View.draw(steps.at(-1), { t: 0.4 }).data, last.data);
  });
  test(`${name}: nothing blinks, and the loop closes`, () => { for (const s of [steps[0], steps.at(-1)]) { assert.equal(jump(View.draw(s, { t: 0 }), View.draw(s, { t: 1 }), 0.02), 0); for (let i = 1; i <= 24; i++) assert.ok(jump(View.draw(s, { t: (i - 1) / 72 }), View.draw(s, { t: i / 72 }), 0.2) < w * h * 0.04, `${s} frame ${i}`); } });
  test(`${name}: everything with a name is in the picture`, () => { const list = name === 'lobule' ? LOBULE_PARTS : PARTS[name] ?? LUNG_PARTS[name]; for (const s of steps) { const at = View.parts(s); assert.deepEqual(Object.keys(at).sort(), list.map(([id]) => id).sort()); for (const [id, [x, y]] of Object.entries(at)) assert.ok(x > 10 && x < w - 10 && y > 4 && y < h - 10, `${id} ${x} ${y}`); } });
}
test('there is a text for every stage', () => { assert.equal(LOBULE[0][0], 0); for (const list of Object.values(MICRO)) assert.equal(list[0][0], LOWEST); for (const list of [LOBULE, ...Object.values(MICRO)]) for (let i = 1; i < list.length; i++) assert.ok(list[i][0] > list[i - 1][0]); });
test('better kidneys have more pumps and doors, and scars let less blood through the liver', () => {
  for (let l = LOWEST + 1; l <= TOP; l++) for (const f of [Nephron.pumps, Cell.PUMPS, Cell.DOORS]) assert.ok(f(l) >= f(l - 1)); assert.ok(Nephron.pumps(TOP) > 1.8 * Nephron.pumps(0)); assert.ok(Lobule.open(1) < 0.4 && Lobule.open(0) > 0.99);
});
test('better lungs open more capillaries and take in more oxygen', () => { for (const list of Object.values(LUNG_MICRO)) assert.equal(list[0][0], 0); for (let l = 1; l <= 24; l++) for (const f of [Airways.blood, Airways.oxygen, Alveolus.crossing]) assert.ok(f(l) >= f(l - 1)); assert.equal(Airways.blood(24), 100); });
test('the lens starts at one picture and ends at the next', () => { const a = Nephron.draw(0), b = Cell.draw(0); assert.equal(lens(a, b, 0, [80, 80]), a); assert.equal(lens(a, b, 1, [80, 80]), b); assert.ok(lens(a, b, 0.5, [80, 80]).data.every(Number.isInteger)); });
