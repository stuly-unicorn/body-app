import test from 'node:test';
import assert from 'node:assert/strict';
import { drawTableSports, drawTableLungs, drawTableBrain, drawTableGut, drawTableLiver, W, H } from '../art/table.js';
import { drawRoom, POINT } from '../art/hologram.js';

test('the five table pictures are full, repeatable and different', () => {
  const all = [drawTableSports, drawTableLungs, drawTableBrain, drawTableGut, drawTableLiver].map((draw) => { const a = draw(); assert.deepEqual(a.data, draw().data); return a; });
  for (const c of all) { assert.deepEqual([c.w, c.h], [W, H]); const n = c.data.filter((v) => v >= 0).length; assert.ok(n > 700 && n < W * H * 0.8, `${n} pixels`); }
  assert.equal(new Set(all.map((c) => c.data.join())).size, 5);
});

test('the liver on the table changes color all the way, but keeps its shape', () => {
  const looks = [0, 0.3, 0.6, 0.95, 1.3].map((p) => drawTableLiver(p));
  assert.equal(new Set(looks.map((c) => c.data.join())).size, looks.length);
  for (const c of looks) assert.deepEqual(c.data.map((v) => (v >= 0 ? 1 : 0)), looks[0].data.map((v) => (v >= 0 ? 1 : 0)));
});

test('the room fills the screen and has a pad under every picture', () => {
  for (const [width, height] of [[320, 568], [375, 667], [393, 852], [560, 1000]]) {
    const pads = [0, 1, 2, 3, 4].map((i) => [(width * (i + 0.5)) / 5, height - 90]), sizes = { width, height, table: height - 160, feet: height - 164, stand: 80, pads, head: 110 }, c = drawRoom(sizes), bare = drawRoom({ ...sizes, pads: [] });
    assert.ok(c.w * POINT >= width && c.h * POINT >= height && c.data.every((v) => v >= 0));
    for (const [x, y] of pads) assert.notEqual(c.get(Math.round(x / POINT), Math.round(y / POINT)), bare.get(Math.round(x / POINT), Math.round(y / POINT)));
  }
});
