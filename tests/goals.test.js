// The achievements: when they count as reached, what comes next, and whether their pictures are worth working for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { goals, marks, reachedOf, COUNT } from '../js/goals-rules.js';
import * as Gut from '../js/gut-rules.js';
import * as Lungs from '../js/lungs-rules.js';
import * as Sports from '../js/sports-rules.js';
import * as Brain from '../js/brain-rules.js';
import { addSession, weekStart } from '../js/log.js';
import { GOALS } from '../data/goals.js';
import { CHARACTERS } from '../data/sports.js';
import { badge, block, EDGE } from '../art/blocks.js';

const states = (list) => list.map((g) => g.state[0]).join('');
const run = (week, minutes = 30) => (e) => addSession(e, { parts: [], date: weekStart(week), sport: 'running', minutes });
const all = (...steps) => steps.reduce((e, f) => f(e), []);
const running = (events, week) => { const today = weekStart(week), s = Sports.sport(events, 'running', today); return goals({ top: Sports.TOP, level: s.level, weeks: s.weeks, now: week, earned: s.trained }); };
const differ = (a, b) => a.data.reduce((n, c, i) => n + (c !== b.data[i]), 0);

test('eight achievements in every area, evenly spread up to the very top', () => {
  assert.deepEqual(marks(24), [3, 6, 9, 12, 15, 18, 21, 24]); assert.deepEqual(marks(48), [6, 12, 18, 24, 30, 36, 42, 48]);
  assert.deepEqual(Object.keys(GOALS).sort(), ['brain', 'gut', 'lungs', ...CHARACTERS.map((s) => s.id)].sort());
  const names = Object.values(GOALS).flat().map(([name]) => name);
  assert.equal(names.length, 7 * COUNT); assert.equal(new Set(names).size, names.length);
  for (const [id, list] of Object.entries(GOALS)) for (const [name, line] of list) { assert.ok(name.length <= 20, name); if (id !== 'brain') assert.ok(line.length <= 60 && line.endsWith('.'), line); }
});

test('the first one is next at the start, with the earliest week it can be reached', () => {
  const list = running([], 1);
  assert.equal(states(list), 'nlllllll'); assert.deepEqual(list[0], { at: 3, state: 'next', left: 3, done: 0, of: 3, week: 3 }); assert.equal(list[7].week, 24);
  const before = goals({ top: 24, level: 0, weeks: [0], now: 0, earned: false }); assert.equal(before[0].week, 3);
});

test('the earliest week comes true for someone who trains every week', () => {
  let e = [];
  for (let w = 1; w <= 9; w++) {
    const promised = running(e, w).filter((g) => g.state !== 'reached');
    e = run(w)(e); const after = running(e, w);
    for (const g of promised) assert.equal(after.find((x) => x.at === g.at).week, g.week, `week ${w}, level ${g.at}`);
  }
  assert.equal(states(running(e, 9)), 'rrrnllll'); assert.deepEqual(running(e, 9).slice(0, 3).map((g) => g.week), [3, 6, 9]);
});

test('reached once, it stays reached, even when the level slips back', () => {
  const e = all(run(1), run(2), run(3)), late = Sports.sport(e, 'running', weekStart(10)), list = running(e, 10);
  assert.ok(late.level < 3); assert.equal(states(list), 'rnllllll'); assert.equal(list[0].week, 3);
  assert.equal(list[1].left, 6 - late.level); assert.equal(list[1].done, 0);
  const lungs = Lungs.lungs(all(run(1, 150), run(2, 150), run(3, 150)), weekStart(6)), its = goals({ top: Lungs.TOP, level: lungs.level, weeks: lungs.weeks.map((w) => w.level), now: 6, earned: lungs.reached });
  assert.equal(lungs.level, 1); assert.equal(states(its), 'rnllllll');
});

test('the gut counts to 48, so each achievement is six weeks', () => {
  let e = []; for (let w = 1; w <= 7; w++) for (let k = 0; k < 3; k++) e = Gut.addPoint(e, weekStart(w), null, w * 10 + k, `p${w}-${k}`);
  const g = Gut.gut(e, weekStart(7)), list = goals({ top: Gut.TOP, level: g.step, weeks: g.weeks.map((w) => w.step), now: 7, earned: g.reached });
  assert.equal(states(list), 'rnllllll'); assert.equal(list[0].week, 6); assert.deepEqual([list[1].left, list[1].done, list[1].of, list[1].week], [5, 1, 6, 12]);
});

test('the brain counts good weeks of sleep: six for every region', () => {
  let e = []; for (let w = 1; w <= 7; w++) e = Brain.rateSleep(e, 'good', weekStart(w), w);
  const b = Brain.brain(e, weekStart(7)), list = goals({ top: Brain.TOP, level: b.step, weeks: b.weeks.map((w) => w.step), now: 7, earned: b.weeks.at(-1).rating === 'good' });
  assert.equal(states(list), 'rnllllll'); assert.equal(list[0].week, 6); assert.deepEqual([list[1].left, list[1].done, list[1].of, list[1].week], [5, 1, 6, 12]);
});

test('every achievement has a picture that clearly differs from the one before', async () => {
  const [gut, brain, lungs, { drawSport }] = await Promise.all([import('../art/gut.js'), import('../art/brain.js'), import('../art/lungs.js'), import('../js/pictures.js')]);
  const areas = { gut: (n) => gut.draw(n * 6, { t: 0 }), brain: (n) => brain.draw(Brain.regionsAt(n * 6), { t: 0, focus: 0 }), lungs: (n) => lungs.draw(n * 3, { air: 'calm', breath: 0, spin: 0 }) };
  for (const { id } of CHARACTERS) areas[id] = (n) => drawSport(id, n * 3, { tank: 0, parts: 0, dust: 0, belt: 'white', stripes: 0 }, 0);
  for (const [id, draw] of Object.entries(areas)) { let last = draw(1); for (let n = 2; n <= COUNT; n++) { const now = draw(n); assert.ok(differ(last, now) > now.data.length * 0.01, `${id} ${n}: ${differ(last, now)} pixels`); last = now; } }
});

test('blocks leave room in the middle and tell the three states apart', () => {
  const [a, b, c] = ['reached', 'next', 'later'].map((k) => block(k, 80, 110));
  for (const x of [a, b, c]) for (let j = EDGE; j < 110 - EDGE; j++) for (let i = EDGE; i < 80 - EDGE; i++) assert.equal(x.get(i, j), -1);
  assert.ok(differ(a, b) > 1000 && differ(b, c) > 120, `${differ(a, b)} ${differ(b, c)}`); assert.equal(differ(b, block('next', 80, 110)), 0);
});

test('the badge on the main screen is a small gold block with a bright star', () => {
  const c = badge(); assert.equal(c.w, 13); assert.equal(c.get(0, 0), -1); assert.equal(c.get(6, 6), 0xffffff); assert.notEqual(c.get(2, 2), 0xffffff);
});
