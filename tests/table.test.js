import test from 'node:test';
import assert from 'node:assert/strict';
import { drawTableSports, drawTableLungs, drawTableBrain, drawTableGut, drawTableLiver, W, H } from '../art/table.js';
import { drawRoom, POINT } from '../art/hologram.js';
import { newStar, paintStar } from '../js/shooting-stars.js';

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

test('the room fills the screen, has a clear window and a pad under every picture', () => {
  for (const [width, height] of [[320, 568], [375, 667], [393, 852], [560, 1000]]) {
    const pads = [0, 1, 2, 3, 4].map((i) => [(width * (i + 0.5)) / 5, height - 90]), table = height - 160, sizes = { width, height, table, sill: table - 78, feet: table - 4, stand: 80, pads, head: 110 }, c = drawRoom(sizes), bare = drawRoom({ ...sizes, pads: [] });
    const at = (r, x, y) => r.rgba.slice((Math.round(y / POINT) * r.w + Math.round(x / POINT)) * 4).slice(0, 4).join();
    assert.ok(c.w * POINT >= width && c.h * POINT >= height && c.rgba.length === c.w * c.h * 4);
    for (const [x, y] of pads) assert.notEqual(at(c, x, y), at(bare, x, y));
    assert.ok(Number(at(c, width / 2, 200).split(',')[3]) < 40, 'space shows through the window');
    for (const y of [table - 40, table + 30, height - 3]) assert.equal(at(c, 5, y).split(',')[3], '255');
  }
});

test('shooting stars start near an edge, fly down, and stay clear of Neptune', () => {
  for (let i = 0; i < 200; i++) {
    const w = 393, h = 622, s = newStar(w, h, undefined, i / 200), dots = [];
    assert.ok(s.dy > 0 && s.life > 0.8 && s.life < 2 && (s.dx > 0 ? s.x < w / 2 : s.x > w / 2));
    for (let t = 0.05; t < s.life; t += 0.1) paintStar({ fillRect: (x, y) => dots.push([x, y]) }, w, h, s, t);
    assert.ok(dots.length > 20 && dots.every(([x, y]) => Math.hypot(x - (w / 2 - 133), y - (h - 76)) >= 48));
  }
});
