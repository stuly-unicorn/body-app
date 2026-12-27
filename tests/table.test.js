import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawTableSports, drawTableLungs, drawTableBrain, drawTableGut, drawTableLiver, drawTableKidneys, drawTableHeart, W, H } from '../art/table.js';
import { drawRoom, POINT } from '../art/hologram.js';
import { newStar, paintStar } from '../js/shooting-stars.js';

test('the seven table pictures are full, repeatable and different', () => {
  const all = [drawTableSports, drawTableLungs, drawTableBrain, drawTableGut, drawTableLiver, drawTableKidneys, drawTableHeart].map((draw) => { const a = draw(); assert.deepEqual(a.data, draw().data); return a; });
  for (const c of all) { assert.deepEqual([c.w, c.h], [W, H]); const n = c.data.filter((v) => v >= 0).length; assert.ok(n > 700 && n < W * H * 0.8, `${n} pixels`); }
  assert.equal(new Set(all.map((c) => c.data.join())).size, 7);
});

test('the liver on the table changes color all the way, but keeps its shape', () => {
  const looks = [0, 0.3, 0.6, 0.95, 1.3].map((p) => drawTableLiver(p));
  assert.equal(new Set(looks.map((c) => c.data.join())).size, looks.length);
  for (const c of looks) assert.deepEqual(c.data.map((v) => (v >= 0 ? 1 : 0)), looks[0].data.map((v) => (v >= 0 ? 1 : 0)));
});

test('the kidneys on the table show how they are doing, in the same shape', () => {
  const looks = [-1, -0.6, -0.1, 0, 0.1, 0.5, 1].map((p) => drawTableKidneys(p)), shape = (c) => c.data.map((v) => (v >= 0 ? 1 : 0));
  assert.equal(new Set(looks.map((c) => c.data.join())).size, looks.length); for (const c of looks) assert.deepEqual(shape(c), shape(looks[0]));
});

test('the room fills the screen, has a clear window and a pad under every picture', () => {
  for (const [width, height] of [[320, 568], [375, 667], [393, 852], [560, 1000]]) {
    const pads = [0, 1, 2, 3, 4, 5, 6].map((i) => [(width * (i + 0.5)) / 7, height - 90]), table = height - 160, sizes = { width, height, table, sill: table - 78, feet: table - 4, stand: 80, pads }, c = drawRoom(sizes), bare = drawRoom({ ...sizes, pads: [] });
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

test('there is no field of light: only space beside and behind the body', () => {
  for (const [width, height] of [[744, 1133], [820, 1180], [1180, 820], [1376, 1032]]) {
    const table = height - 210, c = drawRoom({ width, height, table, sill: table - 78, feet: table - 10, stand: 120, pads: [[width / 2, height - 110]], big: 1.5 });
    const alpha = (x, y) => c.rgba[(Math.round(y / POINT) * c.w + Math.round(x / POINT)) * 4 + 3];
    assert.equal(c.w, Math.ceil(width / POINT));
    for (let x = 24; x < width - 24; x += 3) for (const y of [20, 70, 300, table - 110]) assert.equal(alpha(x, y), 0, `something hangs in front of space at ${x}, ${y}`);
    assert.equal(alpha(width / 2, height - 20), 255, 'the table is solid');
  }
});
test('the layout and the pictures switch to the iPad size at the same moment', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8'), js = readFileSync(new URL('../js/stage.js', import.meta.url), 'utf8');
  const [, w, h] = css.match(/@media \(min-width: (\d+)px\) and \(min-height: (\d+)px\)/); assert.ok(js.includes(`innerWidth >= ${w} && innerHeight >= ${h}`));
  assert.ok(js.includes(`tablet() ? ${css.match(/:root \{ --column: (\d+)px; --edge/)[1]} : 560`));
});
