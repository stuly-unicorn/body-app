// Invented courses and results only. Real ones never belong in this file.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Brain from '../js/brain-rules.js';
import { makeBackup, readBackup, valid } from '../js/saved.js';
import { PARTS } from '../data/sections.js';
import { REGIONS, semesterName, gradeText } from '../data/brain.js';

const DAY = '2027-10-04', pct = (value) => ({ kind: 'percent', value }), course = (events, id, semester = 1, more = {}) => Brain.addCourse(events, { semester, name: `Course ${id}`, kind: 'percent', ...more }, DAY, 5, id);
const grade = (events, id, g) => { const e = events.find((x) => x.id === id); return Brain.editTest(events, id, { name: e.name, date: e.date, grade: g }); };

test('a new course starts with an empty midterm and final', () => {
  const [one] = Brain.brain(course([], 'a')).semesters;
  assert.deepEqual(one.courses[0].tests.map((t) => [t.name, t.part, t.shine]), [['Midterm', 'branches', null], ['Final', 'wiring', null]]);
  assert.equal(one.total, 2); assert.equal(one.complete, false);
  assert.deepEqual(Brain.brain([]).finished, []); assert.equal(Brain.brain([]).semesters.length, REGIONS.length);
});

test('a region lights up when every test of every course is in, and any grade counts the same', () => {
  let e = course(course([], 'a'), 'b');
  for (const [id, g] of [['a-branches', pct(12)], ['a-wiring', pct(99)], ['b-branches', pct(70)]]) { e = grade(e, id, g); assert.deepEqual(Brain.brain(e).finished, []); }
  const last = grade(e, 'b-wiring', pct(40));
  assert.deepEqual(Brain.brain(last).finished, [1]); assert.deepEqual(Brain.compareBrain(e, last), { lit: 1, all: false });
  assert.deepEqual(Brain.compareBrain(last, grade(last, 'b-wiring', pct(90))), { lit: null, all: false }); // a correction is not a new region
});

test('semesters can be finished in any order, and the eighth one completes the brain', () => {
  const seven = Brain.samples([], 8, DAY).filter((e) => e.id !== 'sample-3-1-wiring'), all = Brain.addTest(seven, 'sample-3-1', { name: 'Final', grade: pct(80) }, DAY, 9, 'late');
  assert.equal(Brain.brain(seven.concat({ type: 'result', id: 'late', course: 'sample-3-1', part: 'wiring', name: 'Final', date: DAY, at: 1 })).finished.length, 7);
  assert.equal(all.at(-1).part, 'wiring'); // the missing part is filled first
  assert.equal(Brain.openSemester(Brain.samples([], 2, DAY)), 3); assert.equal(Brain.openSemester([]), 1);
  assert.equal(Brain.grown([]), 0); assert.equal(Brain.grown(Brain.samples([], 8, DAY)), 1);
});

test('higher results shine more, whatever the kind, and pass has its own style', () => {
  const p = (g) => Brain.shine(g).power;
  assert.ok(p(pct(95)) > p(pct(80)) && p(pct(80)) > p(pct(65))); assert.equal(p(pct(100)), 1); assert.equal(p(pct(110)), 1); assert.equal(p(pct(0)), 0);
  const letters = Object.values(Brain.LETTERS); assert.deepEqual([...letters].sort((a, b) => b - a), letters);
  const german = (value) => ({ kind: 'number', worst: 5, best: 1, value }); // a scale where 1 is the best
  assert.ok(p(german(1)) === 1 && p(german(1.7)) > p(german(2.7)));
  assert.equal(p({ kind: 'number', worst: 0, best: 20, value: 16 }), p(pct(80)));
  const pass = Brain.shine({ kind: 'pass' }); assert.ok(pass.pass && pass.power > p(pct(85))); assert.equal(Brain.shine(undefined), null);
});

test('only results that fit their kind are accepted', () => {
  for (const g of [pct(-1), pct(130), pct(NaN), pct('90'), { kind: 'letter', value: 'E' }, { kind: 'letter', value: 'toString' }, { kind: 'number', worst: 0, best: 20, value: 21 }, { kind: 'number', worst: 3, best: 3, value: 3 }, { kind: 'stars', value: 5 }, null]) assert.equal(Brain.goodGrade(g), false);
  assert.throws(() => grade(course([], 'a'), 'a-branches', pct(400)), /does not fit/);
  assert.throws(() => course([], 'a', 1, { name: '  ' }), /name/); assert.throws(() => course([], 'a', 1, { kind: 'number', worst: 1, best: 1 }), /cannot be the same/);
});

test('changing how a course reports results keeps the old ones', () => {
  let e = grade(course([], 'a'), 'a-branches', pct(88));
  e = Brain.editCourse(e, 'a', { semester: 1, name: 'Renamed', kind: 'number', worst: 0, best: 4 });
  const c = Brain.courseIn(e, 'a'); assert.equal(c.name, 'Renamed'); assert.equal(c.best, 4); assert.deepEqual(c.tests[0].grade, pct(88));
  const back = Brain.courseIn(Brain.editCourse(e, 'a', { semester: 1, name: 'Renamed', kind: 'pass' }), 'a'); assert.ok(!('best' in back)); assert.equal(back.spot, c.spot);
});

test('courses keep their place, and moving one finds a free place', () => {
  let e = course(course(course(course([], 'a'), 'b'), 'c'), 'd', 2);
  e = Brain.deleteCourse(e, 'b'); assert.ok(!e.some((x) => x.course === 'b'));
  assert.equal(Brain.courseIn(e, 'c').spot, 2); e = course(e, 'n'); assert.equal(Brain.courseIn(e, 'n').spot, 1);
  e = Brain.editCourse(e, 'd', { semester: 1, name: 'Course d', kind: 'percent' }); assert.equal(Brain.courseIn(e, 'd').spot, 3);
  let full = []; for (let i = 0; i < Brain.MOST; i++) full = course(full, `f${i}`); assert.throws(() => course(full, 'more'), /12 courses/);
  assert.throws(() => Brain.editCourse(course(full, 'x', 2), 'x', { semester: 1, name: 'x', kind: 'percent' }), /12 courses/);
});

test('tests can be added, renamed and removed', () => {
  let e = Brain.addTest(course([], 'a'), 'a', { name: 'Practical', grade: { kind: 'pass' } }, DAY, 7, 'x');
  assert.equal(Brain.courseIn(e, 'a').tests.at(-1).part, 'extra'); e = Brain.deleteTest(e, 'a-branches'); e = Brain.addTest(e, 'a', { name: 'Paper' }, DAY, 8, 'y');
  assert.deepEqual(Brain.courseIn(e, 'a').tests.map((t) => t.name), ['Paper', 'Final', 'Practical']);
  e = Brain.editTest(e, 'x', { name: 'Lab', date: DAY }); assert.equal(Brain.courseIn(e, 'a').tests.at(-1).grade, undefined);
  assert.deepEqual(Brain.brain(Brain.deleteTest(Brain.deleteTest(Brain.deleteTest(e, 'x'), 'y'), 'a-wiring')).finished, []); // no tests is not finished
});

test('a backup brings courses and results back, and refuses broken ones', () => {
  const e = Brain.samples([], 3, DAY); assert.ok(valid(e, PARTS)); assert.deepEqual(readBackup(makeBackup(e), PARTS).events, e);
  const broken = (fn) => { const copy = structuredClone(e); fn(copy); return valid(copy, PARTS); };
  assert.equal(broken((x) => { x[0].semester = 9; }), false); assert.equal(broken((x) => { x[1].course = 'nobody'; }), false);
  assert.equal(broken((x) => { x[1].grade = pct(900); }), false); assert.equal(broken((x) => { x[1].id = x[2].id; }), false); assert.equal(broken((x) => { x[0].name = ''; }), false);
  assert.equal(valid('nonsense', PARTS), false);
});

test('words', () => {
  assert.equal(semesterName(1), 'Year 1, semester 1'); assert.equal(semesterName(8), 'Year 4, semester 2');
  assert.deepEqual([undefined, { kind: 'pass' }, pct(91.5), { kind: 'letter', value: 'B+' }].map(gradeText), ['Not in yet', 'Pass', '91.5%', 'B+']);
});
