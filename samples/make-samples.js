// Makes the labelled sample images. Run: node samples/make-samples.js
import { Canvas, hex } from '../art/pixel.js';
import * as body from '../art/body.js';
import * as ankle from '../art/ankles.js';
import { W as AW, H as AH } from '../art/tissue.js';
import { savePng } from './png.js';

const FONT = { A: '.#. #.# ### #.# #.#', B: '##. #.# ##. #.# ##.', C: '.## #.. #.. #.. .##', D: '##. #.# #.# #.# ##.', E: '### #.. ##. #.. ###', F: '### #.. ##. #.. #..', G: '.## #.. #.# #.# .##', H: '#.# #.# ### #.# #.#', I: '# # # # #', J: '..# ..# ..# #.# .#.', K: '#.# #.# ##. #.# #.#', L: '#.. #.. #.. #.. ###', M: '#...# ##.## #.#.# #...# #...#', N: '#..# ##.# #.## #..# #..#', O: '.#. #.# #.# #.# .#.', P: '##. #.# ##. #.. #..', Q: '.#. #.# #.# .#. ..#', R: '##. #.# ##. #.# #.#', S: '.## #.. .#. ..# ##.', T: '### .#. .#. .#. .#.', U: '#.# #.# #.# #.# ###', V: '#.# #.# #.# #.# .#.', W: '#...# #...# #.#.# ##.## #...#', X: '#.# #.# .#. #.# #.#', Y: '#.# #.# .#. .#. .#.', Z: '### ..# .#. #.. ###', 0: '### #.# #.# #.# ###', 1: '.# ## .# .# .#', 2: '##. ..# .#. #.. ###', 3: '##. ..# .#. ..# ##.', 4: '#.# #.# ### ..# ..#', 5: '### #.. ##. ..# ##.', 6: '.## #.. ### #.# ###', 7: '### ..# .#. .#. .#.', 8: '### #.# ### #.# ###', 9: '### #.# ### ..# ##.', ' ': '.. .. .. .. ..', ',': '. . . # #' };
function text(c, str, x, y, color, s = 1) {
  for (const ch of str.toUpperCase()) {
    const rows = FONT[ch].split(' ');
    rows.forEach((r, j) => [...r].forEach((p, i) => { if (p === '#') for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) c.set(x + i * s + a, y + j * s + b, color); }));
    x += (rows[0].length + 1) * s;
  }
  return x;
}
const BG = hex('#04060b'), INK = hex('#dfe8f5'), DIM = hex('#7f97bd'), dir = new URL('.', import.meta.url).pathname;

{ // Body map with example levels
  const demo = { neck: 'red', shoulders: 'green', upperBack: 'yellow', chest: 'green', biceps: 'yellow', elbows: 'orange', hands: 'green', core: 'evolved', lowerBack: 'orange', hips: 'yellow', glutes: 'orange', quads: 'green', hamstrings: 'yellow', knees: 'red', calves: 'green', ankles: 'evolved' };
  const c = new Canvas(body.W * 2 + 24, body.H + 46); c.data.fill(BG);
  ['front', 'back'].forEach((view, i) => {
    const x = 8 + i * (body.W + 8);
    c.draw(body.drawBody(view, (s) => body.LEVELS[demo[s]]), x, 18);
    text(c, view, x + 46 - (view === 'front' ? 1 : 0), 7, INK);
    text(c, view === 'front' ? 'R' : 'L', x + 6, 40, DIM, 2); text(c, view === 'front' ? 'L' : 'R', x + 100, 40, DIM, 2);
  });
  let x = 18;
  for (const [key, label] of [['red', 'injured'], ['orange', 'weak'], ['yellow', 'tight'], ['green', 'good'], ['evolved', 'evolved']]) {
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) c.set(x + i, body.H + 28 + j, body.LEVELS[key][j < 1 || i < 1 ? 4 : j > 5 || i > 5 ? 2 : 3]);
    x = text(c, label, x + 10, body.H + 29, INK) + 8;
  }
  savePng(dir + 'body-map.png', c, 5);
}
{ // Ankle at the five sample steps
  const items = [[1, 'swollen, torn, cracked'], [12, 'half the ligaments healed'], [24, 'healed, gold in the cracks'], [36, 'titanium plates, cables'], [48, 'full power up']];
  const pw = AW + 8, ph = AH + 26, c = new Canvas(pw * 3 + 8, ph * 2 + 6); c.data.fill(BG);
  items.forEach(([step, label], i) => {
    const x = 8 + (i % 3) * pw + (i > 2 ? pw / 2 : 0), y = 6 + Math.floor(i / 3) * ph;
    c.draw(ankle.draw(step), x, y);
    text(c, `step ${step}`, x + 91, y + 6, INK, 2);
    text(c, label, x + 8, y + AH + 6, DIM);
  });
  savePng(dir + 'ankle-steps.png', c, 4);
}
{ // Every section: the muscle picture, then the X-ray fully injured and fully healed
  const { SECTIONS } = await import('../data/sections.js');
  const pw = AW * 3 + 16, ph = AH + 22, c = new Canvas(pw * 2 + 10, ph * 8 + 6); c.data.fill(BG);
  for (const [i, s] of SECTIONS.entries()) {
    const { draw, surface } = await import(`../art/${s.art}.js`), x = 10 + (i % 2) * pw, y = 16 + Math.floor(i / 2) * ph;
    text(c, s.name, x, y - 9, INK);
    c.draw(surface(24, body.stepColors(24)), x, y); c.draw(draw(0), x + AW + 2, y); c.draw(draw(24), x + (AW + 2) * 2, y);
  }
  savePng(dir + 'all-sections.png', c, 2);
}
{ // Lungs: one sample from every stage, plus the colors of an easy and a hard breath
  const { draw } = await import('../art/lungs.js');
  const items = [[0, 'healthy'], [4, 'capillary glow'], [8, 'alveoli bloom'], [12, 'titanium airway'], [16, 'oxygen tanks'], [20, 'twin turbos'], [24, 'storm lungs'], [0, 'breath after an easy session', 'easy'], [0, 'breath after a hard session', 'hard']];
  const pw = AW + 8, ph = AH + 24, c = new Canvas(pw * 3 + 8, ph * 3 + 4); c.data.fill(BG);
  items.forEach(([level, label, air], i) => {
    const x = 8 + (i % 3) * pw, y = 6 + Math.floor(i / 3) * ph;
    c.draw(draw(level, { air: air ?? 'calm', breath: air ? 1 : 0.4 }), x, y);
    text(c, air ? label : `level ${level}, ${label}`, x + 2, y + AH + 5, INK);
  });
  savePng(dir + 'lungs.png', c, 4);
}
{ // Sports: the last level of every stage
  const rows = [['jiujitsu', ['egg', 'hatchling', 'python', 'armored titan snake']], ['running', ['rusty engine', 'v6', 'v8', 'turbo v12']], ['swimming', ['newborn calf', 'young orca', 'full grown orca', 'armored titan orca']], ['cycling', ['moped', 'street bike', 'superbike', 'futuristic bike']]];
  const pw = AW + 6, ph = AH + 18, c = new Canvas(pw * 4 + 6, ph * 4 + 6); c.data.fill(BG);
  for (const [j, [sport, names]] of rows.entries()) { const { draw } = await import(`../art/${sport}.js`); names.forEach((name, i) => { const x = 6 + i * pw, y = 6 + j * ph; c.draw(draw((i + 1) * 6, { t: 0.06 }), x, y); text(c, `level ${(i + 1) * 6}, ${name}`, x + 1, y + AH + 4, INK); }); }
  savePng(dir + 'sports.png', c, 3);
}
{ // The jiu-jitsu snake on its own, larger
  const { draw } = await import('../art/jiujitsu.js'), pw = AW + 6, ph = AH + 18, c = new Canvas(pw * 2 + 6, ph * 2 + 6); c.data.fill(BG);
  ['egg', 'hatchling', 'python', 'armored titan snake'].forEach((name, i) => { const x = 6 + (i % 2) * pw, y = 6 + Math.floor(i / 2) * ph; c.draw(draw((i + 1) * 6, { t: 0.06 }), x, y); text(c, `level ${(i + 1) * 6}, ${name}`, x + 1, y + AH + 4, INK); });
  savePng(dir + 'snake.png', c, 5);
}
{ // Titanium upgrades for the body, on the glowing film the app shows them on
  const { titanium } = await import('../art/titanium.js'), { glowing } = await import('../art/scan.js'), pw = AW + 6, ph = AH + 18;
  const sheets = {
    'titanium.png': [['upperBack', 'upper back, jetpack'], ['chest', 'chest, reactor core'], ['core', 'core, energy shield'], ['hands', 'hands, grappling grip'], ['neck', 'neck, shock absorbers'], ['lowerBack', 'lower back, armored spine'], ['quads', 'quads, turbo pistons'], ['hamstrings', 'hamstrings, launch cables']],
    'titanium-2.png': [['biceps', 'biceps, hydraulic arms'], ['elbows', 'elbows, titanium hinge'], ['knees', 'knees, spring joint'], ['shoulders', 'shoulders, turret joint'], ['hips', 'hips, gyro joint'], ['glutes', 'glutes, power engine'], ['calves', 'calves, jump springs']],
  };
  for (const [file, rows] of Object.entries(sheets)) {
    const c = new Canvas(pw * 4 + 6, ph * rows.length + 6); c.data.fill(BG);
    for (const [j, [id, name]] of rows.entries()) { const { draw } = await import(`../art/${id}.js`); [6, 12, 18, 24].forEach((level, i) => { const x = 6 + i * pw, y = 6 + j * ph; c.draw(glowing(titanium[id](draw(24), level + 24, { t: 0.1 })), x, y); text(c, i ? `titanium ${level}` : `titanium ${level}, ${name}`, x + 1, y + AH + 4, INK); }); }
    savePng(dir + file, c, 3);
  }
}
