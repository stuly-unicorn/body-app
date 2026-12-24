// The rules for the achievements. Nothing about them is stored: they follow from the levels, and those from the entries.
//
//   Eight in every area, one for each eighth of the way
//   Reached once, it stays reached, even if the lungs or a sport slip back later
//   The first one not reached yet is "next", the rest come "later"
export const COUNT = 8;
export const marks = (top) => Array.from({ length: COUNT }, (_, i) => (top / COUNT) * (i + 1));

// top     the highest level
// level   the level today
// weeks   the level at the end of each week, week 1 first, the open week last
// now     the number of this week, below 1 before the start
// earned  whether this week already moved it up, since that happens once a week
// The `week` of a goal is when it was reached, or the earliest week it can be reached.
export function goals({ top, level, weeks, now, earned }) {
  const all = marks(top), size = top / COUNT, best = Math.max(level, ...weeks), next = all.find((at) => at > best);
  return all.map((at) => {
    if (at <= best) return { at, state: 'reached', week: weeks.findIndex((l) => l >= at) + 1 };
    const left = at - level;
    return { at, state: at === next ? 'next' : 'later', left, done: Math.max(0, level - (at - size)), of: size, week: now < 1 ? left : now + left - (earned ? 0 : 1) };
  });
}

// The brain has no levels: every finished semester is one, and the last one needs all of them.
export function brainGoals(semesters) {
  const whole = semesters.every((s) => s.complete), done = semesters.map((s, i) => (i < COUNT - 1 ? s.complete : whole)), next = done.indexOf(false);
  return semesters.map((s, i) => ({ at: i + 1, state: done[i] ? 'reached' : i === next ? 'next' : 'later', done: s.results, of: s.total }));
}
export const reachedOf = (list) => list.filter((g) => g.state === 'reached').length;
