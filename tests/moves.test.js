// Checks the suggested moves of every body section.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES } from '../data/moves.js';
import { SECTIONS } from '../data/sections.js';

test('every section has at least one move for the small muscles and two stretches', () => {
  assert.deepEqual(Object.keys(MOVES).sort(), SECTIONS.map((s) => s.id).sort());
  for (const s of SECTIONS) { assert.ok(MOVES[s.id].strengthen.length >= 1, s.id); assert.ok(MOVES[s.id].stretch.length >= 2, s.id); }
});

test('every move says what it reaches, how to do it and how much', () => {
  for (const [id, { strengthen, stretch }] of Object.entries(MOVES)) {
    const all = [...strengthen, ...stretch]; assert.equal(new Set(all.map(([name]) => name)).size, all.length, `${id} has a move twice`);
    for (const move of all) {
      assert.equal(move.length, 4, `${id}: ${move[0]}`); const [name, reaches, how, much] = move;
      assert.ok(name.length <= 28 && reaches.length <= 52 && how.length <= 200 && much.length <= 40, `${id}: ${name} is too long`);
      assert.ok(how.endsWith('.') && ![name, reaches, much].some((t) => t.endsWith('.')), `${id}: ${name}`); assert.match(much, /\d/, `${id}: ${name} needs an amount`);
      assert.ok(!move.join('').includes('\u2014'), `${id}: ${name}`);
    }
  }
});

test('the moves that were asked for are there', () => {
  const has = (id, name) => MOVES[id].stretch.some(([n]) => n === name);
  assert.ok(has('shoulders', 'Doorway shoulder stretch')); assert.ok(has('hips', 'Pigeon pose')); assert.ok(has('glutes', 'Pigeon pose')); assert.match(MOVES.shoulders.strengthen[0][2], /shoulder height/);
});
