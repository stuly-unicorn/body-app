// The lessons of the heart. Run with: node --test tests/learn-heart.test.js
import test from 'node:test'; import assert from 'node:assert/strict';
import { checkLessons } from './learn-shape.js'; import { LESSONS, SOURCES, MEDICINE_SOURCES } from '../data/learn-heart.js';
import * as Heart from '../art/heart.js'; import * as Coronary from '../art/learn/heart-coronary.js'; import * as Artery from '../art/learn/heart-artery.js'; import * as Rooms from '../art/learn/heart-chambers.js'; import * as Cell from '../art/learn/heart-cell.js';
checkLessons('heart', LESSONS);
const beat = Array.from({ length: 400 }, (_, i) => i / 400), rest = { null: null, as: 'as', mr: 'mr' };

test('every level has the same four places, all pictures have the same size, and every source is a link', () => {
  for (const views of Object.values(LESSONS)) assert.deepEqual(views.map((v) => v.place), ['organ', 'near', 'chambers', 'cell']);
  for (const m of [Heart, Coronary, Artery, Rooms, Cell]) assert.deepEqual([m.W, m.H], [332, 288]); for (const [name, link] of [...SOURCES, ...MEDICINE_SOURCES]) assert.ok(name && /^https:\/\//.test(link));
});
test('the heart itself is unchanged: painting nothing on it gives the same picture without the drops of light', () => { const own = Heart.draw(0, { t: 0.2 }).data; Heart.draw(0, { t: 0.2, over: (px) => px.fill(0) }); assert.deepEqual(Heart.draw(0, { t: 0.2 }).data, own); });
test('the coronary flow to the left side is mostly in diastole, and a closed artery changes the picture', () => { assert.equal(Coronary.phase(0.1), 'Systole'); assert.equal(Coronary.phase(0.8), 'Diastole'); for (const b of ['lad', 'circ', 'rca']) assert.notDeepEqual(Coronary.draw({ sec: 1, block: b }).data, Coronary.draw({ sec: 1 }).data); });
test('the plaque takes half of the diameter, which leaves 1/16 of the flow', () => { assert.ok(Math.abs(Artery.narrow - 0.5) < 0.03); assert.equal(Artery.flowLeft(0.5), 1 / 16); });
test('the valves are never all open: the ones into and out of the ventricles take turns, and all are closed twice in every beat', () => {
  const both = beat.map((b) => Rooms.open(b)); assert.ok(both.every(({ av, sl }) => Math.min(av, sl) === 0)); let shut = 0; both.forEach(({ av, sl }, i) => { const was = both.at(i - 1); if (av + sl === 0 && was.av + was.sl > 0) shut++; }); assert.equal(shut, 2);
});
test('the ventricles only change their volume while a valve is open, and pump out between 55 and 70 percent', () => {
  for (let i = 1; i < 400; i++) { const [a, b] = [beat[i - 1], beat[i]], d = Rooms.full(b) - Rooms.full(a); if (Math.abs(d) > 1e-6) assert.ok(d > 0 ? Rooms.open(b).av > 0 : b >= Rooms.TIMES.eject[0] && b <= Rooms.TIMES.eject[1] + 0.01, `${b}`); }
  const all = beat.map(Rooms.full), out = 1 - Math.min(...all) / Math.max(...all); assert.ok(out >= 0.55 && out <= 0.7, `${out}`); assert.ok(Math.abs(Rooms.full(0) - Rooms.full(0.9999)) < 0.01);
});
test('the signal waits in the AV node until the atria have squeezed, and the ventricles follow it', () => { assert.equal(Rooms.spark(0.1).below, 0); assert.ok(Rooms.atrium(0.17) > 0.8); assert.equal(Rooms.spark(0.3).below, 1); assert.equal(Rooms.full(0.3), 1); });
test('blood passes a valve only while it is open, and goes back only when the mitral valve leaks', () => {
  for (const valve of Object.values(rest)) { let back = 0, went = 0;
    for (const side of ['right', 'left']) for (let i = 0; i < 40; i++) { const e = { side, i, beat: 0, tv: i % 4 ? -0.3 + (i / 40) * 0.24 : 0.075 + (i / 40) * 0.12, ts: 0.335 + (i / 40) * 0.23, stay: i % 5 < 2 ? 1 : 0, back: side === 'left' && i % 3 === 0, way: [[0, 0], [1, 1], [2, 2]], atr: [230, 110], ven: [230, 200], off: 0 }; e.ta = e.tv - 0.3;
      const { keys, out } = Rooms.path(e, valve); assert.ok(keys.every((k, j) => !j || k[0] >= keys[j - 1][0]), 'in order'); const mod = (t) => ((t % 1) + 1) % 1; assert.ok(Rooms.open(mod(e.tv)).av > 0); assert.ok(Rooms.open(mod(out)).sl > 0, `${out}`); went++; if (keys.length > 10) { back++; assert.equal(valve, 'mr'); } }
    assert.equal(back > 0, valve === 'mr'); assert.ok(went === 80); }
});
test('one ill valve changes the picture', () => { const own = Rooms.draw({ sec: 1.4 }).data; for (const valve of ['as', 'mr']) assert.notDeepEqual(Rooms.draw({ sec: 1.4, valve }).data, own); });
test('as much calcium leaves the cell as came in, and most of it comes from the store', () => { for (const d of ['null', 'adrenaline', 'beta', 'digoxin']) { const t = Cell.tally(d); assert.equal(t.ltype, t.ncx); assert.equal(t.ryr, t.serca); assert.ok(t.ryr > t.ltype); } const t = Cell.tally('null'); assert.equal(t.ltype / (t.ltype + t.ryr), 0.2); });
test('adrenaline makes the beat stronger, faster and quicker to relax, a beta-blocker weaker and slower, digoxin stronger and slower without more calcium coming in', () => {
  const { null: o, adrenaline: a, beta: b, digoxin: d } = Cell.PLAN; assert.ok(a.short > o.short && a.beat < o.beat && a.enter > o.enter && a.release > o.release && a.relax * a.beat < o.relax * o.beat); assert.ok(b.short < o.short && b.beat > o.beat && b.enter < o.enter && b.release < o.release); assert.ok(d.short > o.short && d.beat > o.beat && d.enter === o.enter && d.release > o.release);
});
test('the sarcomeres shorten by no more than their working range, 2.2 to 1.8 micrometers, and are long again before the next beat', () => { for (const d of ['null', 'adrenaline', 'beta', 'digoxin']) { const all = beat.map((b) => Cell.tight(b, d)); assert.ok(Math.max(...all) <= 0.4 / 2.2 && Math.max(...all) > 0.9 * Cell.PLAN[d].short); assert.equal(Cell.tight(0, d), 0); assert.equal(Cell.tight(0.99, d), 0); } });
