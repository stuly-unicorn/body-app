// Until December 2026 the brain grew with courses and results. Nothing uses them any more, but progress and backup files that
// still hold some stay valid, and nothing is ever deleted from them. This only checks such entries.
import { isDate } from './log.js';

const LETTERS = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'];
const number = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 100000, name = (n) => typeof n === 'string' && n.trim().length > 0 && n.length <= 40, scale = (worst, best) => number(worst) && number(best) && worst !== best;
function goodGrade(g) {
  if (!g || typeof g !== 'object') return false;
  if (g.kind === 'percent') return number(g.value) && g.value >= 0 && g.value <= 120;
  if (g.kind === 'letter') return LETTERS.includes(g.value);
  if (g.kind === 'number') return scale(g.worst, g.best) && number(g.value) && g.value >= Math.min(g.worst, g.best) && g.value <= Math.max(g.worst, g.best);
  return g.kind === 'pass';
}
export const goodCourse = (e) => Number.isInteger(e.semester) && e.semester >= 1 && e.semester <= 8 && Number.isInteger(e.spot) && e.spot >= 0 && e.spot < 12 && name(e.name) && ['percent', 'letter', 'number', 'pass'].includes(e.kind) && (e.kind !== 'number' || scale(e.worst, e.best));
export const goodResult = (e) => ['branches', 'wiring', 'extra'].includes(e.part) && name(e.name) && isDate(e.date) && (e.grade === undefined || goodGrade(e.grade));
