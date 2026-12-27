// The brain lessons under the microscope. Run with: node --test tests/learn-brain.test.js
import test from 'node:test'; import assert from 'node:assert/strict';
import { checkLessons } from './learn-shape.js'; import { LESSONS, SOURCES, MEDICINE_SOURCES } from '../data/learn-brain.js';
import * as Organ from '../art/learn/brain-organ.js'; import * as Neuron from '../art/learn/brain-neuron.js'; import * as Synapse from '../art/learn/brain-synapse.js'; import * as Receptors from '../art/learn/brain-receptors.js';
checkLessons('brain', LESSONS);
const changed = (a, b) => a.data.reduce((n, v, i) => n + (v !== b.data[i]), 0), differs = (a, b, [x, y], r = 6) => { let n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = (y + j) * a.w + x + i; if (a.data[k] !== b.data[k]) n++; } return n / (2 * r + 1) ** 2; };
test('all pictures have the same size, so that the zoom works', async () => { for (const views of Object.values(LESSONS)) { assert.deepEqual(views.map((v) => v.place), ['organ', 'near', 'cell']); for (const v of views) { const m = await v.load(); assert.deepEqual([m.W, m.H], [332, 296]); assert.ok(v.tab.length < 10); } } });
test('a stroke: early there is much penumbra, late mostly core, and reopening saves the rest', () => { const [none, early, late, open] = [null, 'early', 'late', 'open'].map(Organ.lost); assert.deepEqual(none, { core: 0, risk: 0 }); assert.ok(early.risk > 0.7 && early.core > 0.03); assert.ok(late.core > 0.7 && late.core > early.core * 3); assert.ok(open.risk === 0 && open.core < late.core / 3); });
test('each artery leaves the right parts pale', () => {
  const pic = (block) => Organ.draw({ sec: 3, block }), [aca, mca, pca, dead] = ['aca', 'mca', 'pca', 'late'].map(pic), P = Organ.parts;
  assert.ok(differs(mca, aca, P.broca) > 0.9 && differs(mca, aca, P.wernicke) > 0.9); assert.ok(differs(mca, pca, P.occipital) > 0.9); assert.equal(differs(aca, mca, P.occipital), 0); assert.ok(differs(aca, pca, [154, 38], 3) > 0.9); for (const id of ['cerebellum', 'stem']) for (const p of [mca, pca, dead]) assert.equal(differs(aca, p, P[id]), 0, id);
});
test('signals: all arrive when healthy, none when myelin is lost, one of three with a sodium channel blocker', () => {
  assert.deepEqual(['well', 'bare', 'block'].map(Neuron.arrivals), [3, 0, 1]);
  const time = (state, s) => { for (let t = 0; t < 7; t += 0.01) if ((Neuron.trip(t, state, 0)?.s ?? 0) >= s) return t; return Infinity; }, s = Neuron.trip(2.2, 'well', 0).s; assert.ok(time('bare', s) > time('well', s) + 1); assert.equal(time('bare', 400), Infinity);
});
test('receptors: calcium only with a strong signal, and a benzodiazepine opens the channel more often, not longer', () => {
  const [weak, strong, benzo] = [null, 'strong', 'benzo'].map(Receptors.flow); assert.equal(weak.calcium, 0); assert.ok(strong.calcium > 0 && strong.sodium > weak.sodium); assert.deepEqual([benzo.sodium, benzo.calcium], [weak.sodium, weak.calcium]); assert.ok(benzo.chloride > weak.chloride);
  const long = (m) => Receptors.openings(m).map(([a, b]) => +(b - a).toFixed(4)); assert.equal(new Set([...long(null), ...long('benzo')]).size, 1); assert.ok(long('benzo').length > long(null).length);
});
test('the switches really change the pictures', () => { assert.ok(changed(Neuron.draw({ sec: 3 }), Neuron.draw({ sec: 3, state: 'bare' })) > 1500); assert.ok(changed(Neuron.draw({ sec: 3 }), Neuron.draw({ sec: 3, state: 'block' })) > 60); assert.ok(changed(Synapse.draw({ sec: 7 }), Synapse.draw({ sec: 7, on: false })) > 1500); });
test('every source is a named link, and none is listed twice', () => { const all = [...SOURCES, ...MEDICINE_SOURCES]; assert.ok(all.every(([n, l]) => n && l.startsWith('https://'))); assert.equal(new Set(all.map(([, l]) => l)).size, all.length); });
