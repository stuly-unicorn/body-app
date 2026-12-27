// Checks the suggested moves of every body section, their moving diagrams, and the close-ups.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOW, RECOVERY } from '../data/recovery.js';
import { SECTIONS } from '../data/sections.js';
import { LEVELS } from '../js/body-rules.js';
import { MOVING, moment, scanAt } from '../art/moves/plate.js';
import { stand, skin } from '../art/moves/figure.js';
import { Mesh } from '../art/moves/geometry.js';
import { build } from '../art/joints/shapes.js';
import { JOINTS, between, camera, nearest, partsOf, travel } from '../art/joints/closeup.js';

const SIDES = ['anterior', 'posterior', 'medial', 'lateral'], JOINT_IDS = SECTIONS.map((s) => s.id).sort();
const groups = Object.entries(RECOVERY).flatMap(([id, sides]) => Object.entries(sides).map(([side, g]) => ({ id, side, ...g })));
const proper = (name, how, much) => {
  assert.ok(name.length <= 28 && how.length <= 200 && much.length <= 40, `${name} is too long`); assert.match(much, /\d/, `${name} needs an amount`);
  assert.ok(how.endsWith('.') && !name.endsWith('.') && !much.endsWith('.'), name); assert.ok(!(name + how + much).includes('\u2014'), name);
};

test('every section has a close-up and moves for each of its sides', () => {
  assert.deepEqual(Object.keys(RECOVERY).sort(), JOINT_IDS); assert.deepEqual(Object.keys(JOINTS).sort(), JOINT_IDS);
  for (const { id, paired } of SECTIONS) { const sides = Object.keys(RECOVERY[id]).sort(); assert.deepEqual(Object.keys(JOINTS[id].views).sort(), sides, id); assert.ok(sides.length >= (paired ? 4 : 3) && sides.every((s) => SIDES.includes(s)), id); }
});

test('every move says what it reaches, how to do it and how much', () => {
  for (const [name, [kind, how, much]] of Object.entries(HOW)) { assert.match(kind, /^[SMT]$/, name); proper(name, how, much); }
});

test('every side has moves for every level of the app', () => {
  const used = new Set();
  for (const { id, side, who, avoid, levels } of groups) {
    assert.ok(who.endsWith('.') && avoid.endsWith('.'), `${id} ${side}`);
    assert.deepEqual(Object.keys(levels), LEVELS.map((l) => l.id), `${id} ${side}`);
    for (const [level, l] of Object.entries(levels)) { assert.ok(l.moves.length >= 3 && new Set(l.moves).size === l.moves.length, `${id} ${side} ${level}`); for (const m of l.moves) { assert.ok(HOW[m], `${m} has no text`); used.add(m); } }
  }
  assert.deepEqual(Object.keys(HOW).filter((m) => !used.has(m)), [], 'moves nobody gets to see');
});

test('a freshly hurt part gets no hops, weights or band stretches', () => {
  for (const { id, side, levels } of groups) for (const m of levels.red.moves) { assert.doesNotMatch(m, /hop|skip|weight|banded|plank|lunge|deadlift/i, `${id} ${side}`); assert.notEqual(HOW[m][0] === 'S' && !/self-hug/i.test(m), true, `${id} ${side}: ${m} is a stretch`); }
});

test('every move has a moving diagram that holds together', () => {
  const mesh = new Mesh();
  for (const name of Object.keys(HOW)) {
    const m = MOVING[name]; assert.ok(m, `${name} is not drawn`); assert.ok([m.yaw, m.pitch, m.half, ...m.mid].every(Number.isFinite), name); assert.ok(Object.values(m.heat).some((v) => v >= 0.45), `${name} lights nothing up`);
    mesh.i = [];
    for (const t of [0, 0.35, 1]) { const B = stand(m.pose(t)), at = skin(mesh, B, m.heat, m.props?.(B) ?? []); let good = mesh.n > 1000; for (let i = 0; i < mesh.n * 10; i++) if (!Number.isFinite(mesh.v[i])) { good = false; break; } assert.ok(good, `${name} at ${t}`); assert.ok(Object.values(at).flat().every(Number.isFinite), name); }
    for (let s = 0; s < 14; s += 0.37) { const t = moment(m, s); assert.ok(t >= 0 && t <= 1, `${name} at ${s} seconds`); }
  }
  for (let s = 0; s < 12; s += 0.1) { const [a, b] = scanAt(s); assert.ok(a >= 0 && b <= 1 && a <= b); }
});

test('the close-ups can be built, and every side names what is on it', () => {
  for (const id of JOINT_IDS) {
    const J = JOINTS[id], mesh = build(J, {}); assert.ok(mesh.n > 5000 && mesh.v.subarray(0, mesh.n * 10).every(Number.isFinite), id);
    for (const side of Object.keys(J.views)) { const { hot, off = [] } = J.views[side], known = new Set([...Object.keys(J.soft), ...J.bones.map((b) => b.key)]); assert.ok(partsOf(id, side).length >= 3, `${id} ${side}`); for (const k of off) assert.ok(known.has(k), `${id} ${side} hides ${k}, which is not there`);
      const m = build(J, {}, off); assert.ok(m.v.subarray(0, m.n * 10).every(Number.isFinite) && m.n * 10 < m.v.length, `${id} ${side}`); for (const k of hot) assert.ok(J.spots[k]?.every(Number.isFinite), `${id} ${side}: ${k} is hidden`); assert.equal(nearest(id, camera(id, side).yaw + 370), side); }
  }
  assert.equal(between(350, 10), 20); assert.equal(between(10, 350), -20);
  const a = camera('knees', 'anterior'), b = camera('knees', 'medial'); assert.ok(Math.abs(between(travel(a, b, 1).yaw, b.yaw)) < 1e-9);
});

test('the moves that were asked for are there', () => {
  const has = (id, name) => Object.values(RECOVERY[id]).some((g) => Object.values(g.levels).some((l) => l.moves.includes(name)));
  assert.ok(has('shoulders', 'Doorway shoulder stretch')); assert.ok(has('hips', 'Pigeon pose')); assert.ok(has('glutes', 'Pigeon pose')); assert.ok(has('shoulders', 'Cable external rotation')); assert.match(HOW['Cable external rotation'][1], /shoulder height/);
});
