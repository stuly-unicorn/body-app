// One liver cell under the microscope. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Whole from '../art/liver.js';
import * as Cell from '../art/liver-cell.js';
import { CELL_STAGES } from '../data/liver.js';
import { cellStageAt } from '../js/liver-rules.js';

const light = (v) => (v < 0 ? 0 : ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255);
const jump = (a, b, by) => a.data.reduce((n, v, i) => n + (Math.abs(light(v) - light(b.data[i])) > by), 0);
const at = (part, options) => Cell.draw(Whole.cellState(Whole.FIRST_CELL, part), options);

test('every point of the liver opens a cell, and the space around it does not', () => {
  for (const part of [0, 0.5, 1, 1.4]) {
    const seeds = new Set(); for (let y = 60; y < 200; y += 6) for (let x = 60; x < 180; x += 6) { const s = Whole.cellAt(part, x, y); if (s !== null) seeds.add(s); }
    assert.ok(seeds.size > 40, `${part}: ${seeds.size} cells`); assert.equal(Whole.cellAt(part, 300, 260), null); assert.equal(Whole.cellAt(part, -5, -5), null);
    for (const s of seeds) { const c = Whole.cellState(s, part); assert.ok(c.v >= 0 && c.v <= 4 && c.near.length === 6 && c.near.every((n) => n >= 0 && n <= 4) && c.x > 0 && c.x < Whole.W && c.y > 0 && c.y < Whole.H); }
  }
});

test('the usual cell shows the first drink, and every step of its harm looks different', () => {
  assert.ok(jump(at(0), at(1 / 30), 0.03) > 100);
  const list = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((v) => Cell.draw({ seed: 3, v, near: Array(6).fill(v) }));
  for (let i = 1; i < list.length; i++) assert.ok(jump(list[i - 1], list[i], 0.08) > 1500, `step ${i}`);
});

test('every cell can be drawn, always the same way', () => {
  for (let seed = 0; seed < Whole.cellCount; seed += 9) for (const part of [0, 0.7]) {
    const s = Whole.cellState(seed, part), a = Cell.draw(s, { t: 0.4, clear: 0.3 }); assert.deepEqual([a.w, a.h], [Whole.W, Whole.H]);
    assert.ok(a.data.every((v) => Number.isInteger(v) && v >= -1 && v <= 0xffffff), `cell ${seed}`); assert.deepEqual(a.data, Cell.draw(s, { t: 0.4, clear: 0.3 }).data);
  }
});

test('nothing blinks, and the loop closes', () => {
  for (const part of [0, 0.5, 1]) for (let i = 1; i <= 30; i++) assert.ok(jump(at(part, { t: (i - 1) / 30 }), at(part, { t: (i % 30) / 30 }), 0.2) < Whole.W * Whole.H * 0.04, `${part} frame ${i}`);
});

test('zooming starts at the liver and ends at the cell', () => {
  const a = Whole.draw(0.3), b = at(0.3); assert.equal(Cell.zoom(a, b, 0, [100, 100]), a); assert.equal(Cell.zoom(a, b, 1, [100, 100]), b);
  for (const p of [0.1, 0.5, 0.9]) assert.ok(Cell.zoom(a, b, p, [40, 200]).data.every(Number.isInteger));
});

test('every step has a name and a text', () => {
  assert.deepEqual([0, 0.01, 0.1, 1, 1.9, 2, 3, 3.8, 3.95, 4].map(cellStageAt), [0, 0, 1, 2, 2, 3, 4, 4, 5, 5]); assert.equal(CELL_STAGES.length, 6);
  for (const s of CELL_STAGES) assert.ok(s.name.length <= 24 && s.text.length < 100 && s.see.length < 180, s.name);
});
