// What every lesson file must keep to. Used by tests/learn*.test.js:  checkLessons('heart', LESSONS)
import test from 'node:test'; import assert from 'node:assert/strict';
export function checkLessons(organ, lessons) {
  for (const [level, views] of Object.entries(lessons)) for (const v of views) test(`${organ}, level ${level}, ${v.place}: every part has a name, can be tapped and is explained, and every question has an answer`, async () => {
    const m = await v.load(), ids = v.parts.map(([id]) => id).sort(); assert.equal(ids.length, new Set(ids).size);
    for (const [value] of v.choices ?? [[null]]) {
      assert.deepEqual(Object.keys(v.labels).sort(), ids); assert.deepEqual(Object.keys(m.parts).sort(), ids); for (const [id, [x, y]] of Object.entries(m.parts)) assert.equal(m.hit(x, y, value), id);
      if (v.steps) assert.deepEqual(v.steps.map(([id]) => id).sort(), ids); else { for (const p of v.parts) { assert.ok(p[2] && p[3]); assert.ok(p[4](value).every(([a, b]) => a && b)); } assert.ok(v.note(value)); assert.ok(v.chips(value).every(([, x, y]) => x >= 0 && x <= m.W && y >= 0 && y <= m.H)); }
      for (const pick of [null, ...ids]) { const c = m.draw({ sec: 3.3, pick, ...(v.key ? { [v.key]: value } : {}) }); assert.deepEqual([c.w, c.h], [m.W, m.H]); }
    }
    for (const [q, right, why] of v.quiz) { assert.ok(why); for (const id of right) assert.ok(ids.includes(id), q); }
  });
}
