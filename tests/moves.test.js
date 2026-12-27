// Checks the suggested moves of every body section, their moving diagrams, and the close-ups of the joints.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES } from '../data/moves.js';
import { HOW, RECOVERY } from '../data/recovery.js';
import { SECTIONS } from '../data/sections.js';
import { LEVELS } from '../js/body-rules.js';
import { MOVING, moment, scanAt } from '../art/moves/plate.js';
import { stand, skin } from '../art/moves/figure.js';
import { Mesh } from '../art/moves/geometry.js';
import { build } from '../art/joints/shapes.js';
import { JOINTS, between, camera, nearest, partsOf, travel } from '../art/joints/closeup.js';

const SIDES = ['anterior', 'posterior', 'medial', 'lateral'], JOINT_IDS = ['ankles', 'hips', 'knees', 'shoulders'];
const groups = Object.entries(RECOVERY).flatMap(([id, sides]) => Object.entries(sides).map(([side, g]) => ({ id, side, ...g })));
const proper = (name, how, much) => {
  assert.ok(name.length <= 28 && how.length <= 200 && much.length <= 40, `${name} is too long`); assert.match(much, /\d/, `${name} needs an amount`);
  assert.ok(how.endsWith('.') && !name.endsWith('.') && !much.endsWith('.'), name); assert.ok(!(name + how + much).includes('\u2014'), name);
};

test('every section has moves, in one of the two lists', () => {
  assert.deepEqual([...Object.keys(MOVES), ...Object.keys(RECOVERY)].sort(), SECTIONS.map((s) => s.id).sort());
  for (const [id, m] of Object.entries(MOVES)) { assert.ok(m.strengthen.length >= 1, id); assert.ok(m.stretch.length >= 2, id); }
});

test('every move says what it reaches, how to do it and how much', () => {
  for (const [id, { strengthen, stretch }] of Object.entries(MOVES)) {
    const all = [...strengthen, ...stretch]; assert.equal(new Set(all.map(([name]) => name)).size, all.length, `${id} has a move twice`);
    for (const move of all) { assert.equal(move.length, 4, `${id}: ${move[0]}`); const [name, reaches, how, much] = move; proper(name, how, much); assert.ok(reaches.length <= 52 && !reaches.endsWith('.'), `${id}: ${name}`); }
  }
  for (const [name, [kind, how, much]] of Object.entries(HOW)) { assert.match(kind, /^[SMT]$/, name); proper(name, how, much); }
});

test('the four joints have four sides, and every side has moves for every level of the app', () => {
  for (const id of JOINT_IDS) assert.deepEqual(Object.keys(RECOVERY[id]).sort(), [...SIDES].sort(), id);
  const used = new Set();
  for (const { id, side, who, avoid, levels } of groups) {
    if (side !== 'all') assert.ok(who.endsWith('.') && avoid.endsWith('.'), `${id} ${side}`);
    assert.deepEqual(Object.keys(levels), LEVELS.map((l) => l.id), `${id} ${side}`);
    for (const [level, l] of Object.entries(levels)) { assert.ok(l.moves.length >= 3 && new Set(l.moves).size === l.moves.length, `${id} ${side} ${level}`); assert.ok(avoid || l.avoid, `${id} ${level} needs a warning`); for (const m of l.moves) { assert.ok(HOW[m], `${m} has no text`); used.add(m); } }
  }
  assert.deepEqual(Object.keys(HOW).filter((m) => !used.has(m)), [], 'moves nobody gets to see');
});

test('a freshly hurt part gets no hops, weights or band stretches', () => {
  for (const { id, side, levels } of groups) for (const m of levels.red.moves) { assert.doesNotMatch(m, /hop|skip|weight|banded|plank|lunge|deadlift/i, `${id} ${side}`); assert.notEqual(HOW[m][0] === 'S' && !/self-hug/i.test(m), true, `${id} ${side}: ${m} is a stretch`); }
});

test('every move of the joints and hamstrings has a moving diagram that holds together', () => {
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
  assert.deepEqual(Object.keys(JOINTS).sort(), JOINT_IDS);
  for (const id of JOINT_IDS) {
    const J = JOINTS[id], mesh = build(J, {}); assert.ok(mesh.n > 5000 && mesh.v.subarray(0, mesh.n * 10).every(Number.isFinite), id);
    for (const side of SIDES) { assert.ok(partsOf(id, side).length >= 3, `${id} ${side}`); for (const k of J.views[side].hot) assert.ok(J.spots[k].every(Number.isFinite), `${id} ${k}`); assert.equal(nearest(id, camera(id, side).yaw + 370), side); }
    J.mesh = J.carved = null;
  }
  assert.equal(between(350, 10), 20); assert.equal(between(10, 350), -20);
  const a = camera('knees', 'anterior'), b = camera('knees', 'medial'); assert.ok(Math.abs(between(travel(a, b, 1).yaw, b.yaw)) < 1e-9);
});

test('the moves that were asked for are there', () => {
  const has = (id, name) => (RECOVERY[id] ? Object.values(RECOVERY[id]).some((g) => Object.values(g.levels).some((l) => l.moves.includes(name))) : MOVES[id].stretch.some(([n]) => n === name));
  assert.ok(has('shoulders', 'Doorway shoulder stretch')); assert.ok(has('hips', 'Pigeon pose')); assert.ok(has('glutes', 'Pigeon pose')); assert.ok(has('shoulders', 'Cable external rotation')); assert.match(HOW['Cable external rotation'][1], /shoulder height/);
});
