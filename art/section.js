// The healing that every newer section shares, so a new body part only has to describe its own anatomy.
//
//   section({ id, outline, sore, torn, late, wraps, hot, paint, muscles }) -> { draw, focus, surface }
//     outline(a, b)   the skin, with its two swellings from 0 (gone) to 1 (full)
//     sore            six sore areas, one per step (1-6). The last two are the swellings
//     torn            four things that re-knit, three steps each (7-18): a fan (has .a) or a band (has .from)
//     late            what returns to normal during steps 19-22: tight knots { x, y, r, long, tilt } or cracks (a list of points)
//     wraps           bandage turns [from, to, step that removes it], loose at step 23 and gone at 24
//     hot(x, y, a, b) which parts of the outline are angry red
//     paint(c, k)     draws the inside, back to front, with the helpers in k (see draw below)
//     muscles(c, m)   the muscle picture, with the helpers in m (see surface below)
import { Canvas, paint as shape, mix, ramp } from './pixel.js';
import { W, H, C, L, done, amount, lerp, dull, layer, skinFill, skinEdge, heat, bruise, muscle, strap, band, fan, tearPoints, crack, wrap } from './tissue.js';

const WEAK = 0.35;
const DARK = [C.muscle[0], mix(C.muscle[0], C.muscle[1], 0.35), mix(C.muscle[0], C.muscle[1], 0.8), mix(C.muscle[1], C.muscle[2], 0.35), mix(C.muscle[2], C.muscle[3], 0.4)];

// A bunched lump of fibers. tight 1 = hard and swollen, 0 = gone. tilt = direction of the fibers in degrees.
export function knot(canvas, { x: cx, y: cy, r, long, tilt }, tight) {
  if (tight <= 0) return;
  const a = (tilt * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), wide = r * (0.5 + 0.5 * tight), tails = long * 1.5;
  for (let y = Math.floor(cy - tails); y <= cy + tails; y++) for (let x = Math.floor(cx - tails); x <= cx + tails; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, run = dx * ux + dy * uy, across = dx * uy - dy * ux, far = Math.abs(run) / tails;
    if (far >= 1 || canvas.get(x, y) < 0) continue;
    const half = wide * (0.2 + 0.8 * Math.exp(-(Math.abs(run / (long * 0.66)) ** 3))) * (1 - far ** 4), u = across / half; // round belly, thin tails
    if (Math.abs(across) > half + 1) continue;
    const hold = Math.min(1, tight * 1.15) * (far > 0.7 ? 1 - (far - 0.7) / 0.3 : 1);
    if (Math.abs(across) > half) { canvas.blend(x, y, DARK[0], hold); continue; }
    const squeeze = tight * Math.exp(-((run / (long * 0.6)) ** 2)), strand = (u + 1) * 2 + 0.32 * squeeze * Math.sin(run * 0.62 + 1), line = strand % 1 < 0.27 && u > -0.8;
    const light = -u - run / long * 0.6, tone = line ? 1 : light > 0.55 ? 4 : light > -0.25 ? 3 : 2;
    canvas.blend(x, y, DARK[tone], hold);
  }
}

// ---- the muscle picture -------------------------------------------------------

const BONE = ramp('#4c5876', '#8c97ad', '#c3c9cf', '#eceadb', '#fffdf0'); // the same pale tone the body map uses

// What the scan sweep starts from: the same part, from the same side, in the color of its level.
//   colors   the ramp for that step from stepColors() in art/body.js, so it matches the body map exactly
export function surfaceOf({ skinAt, dress, muscles, finish }) {
  return (step, colors) => {
    const c = new Canvas(W, H), skin = skinAt(step), tint = (t) => BONE.map((b, i) => mix(b, colors[i], t));
    const m = {
      step, skin, colors, pale: tint(0.22), cord: tint(0.36), deep: colors.map((v) => mix(v, 0x070c18, 0.42)),
      flesh: (mask, angle, look = colors, round = 6) => muscle(c, mask, { angle, round, gap: 4, colors: look }),
      bone: (mask, round = 6) => shape(c, mask, m.pale, { round }),
      tendon: (pts, r = 1.4, seed = 3, look = m.cord) => strap(c, pts, r, look, seed),
      // A flat, slightly see-through band of tissue across what is already there.
      sheet(a, b, r, look = m.cord) {
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        L(a, b, r).and(skin.shrink(2)).each((x, y) => { const v = (-(x + 0.5 - a[0]) * dy + (y + 0.5 - a[1]) * dx) / len; c.blend(x, y, look[v > r - 1.1 ? 1 : v < 1 - r ? 4 : 2], Math.abs(v) > r - 1.1 ? 0.8 : 0.62); });
      },
    };
    skinFill(c, skin);
    muscles(c, m);
    c.data.forEach((v, i) => { if (v >= 0 && !skin.d[i]) c.data[i] = -1; }); // nothing sticks out of the skin
    skinEdge(c, skin);
    dress?.(c, step);
    return finish ? finish(c, step) : c;
  };
}

// ---- a whole section -------------------------------------------------------------

export function section(def) {
  const { id, outline, sore: SORE, torn: TORN, late: LATE, wraps: WRAPS = [], hot: isHot = () => false } = def;
  const skins = new Map(), left = (step, n) => 1 - amount(step, n);
  const skinAt = (step) => {
    const a = left(step, 5), b = left(step, 6), key = Number.isInteger(a) && Number.isInteger(b) ? `${a}${b}` : null;
    if (key && skins.has(key)) return skins.get(key);
    const m = outline(a, b);
    if (key) skins.set(key, m);
    return m;
  };
  const dress = (canvas, step) => {
    const skin = skinAt(step);
    for (const [a, b, off] of WRAPS) wrap(canvas, skin, a, b, 3.6, left(step, off));
    const hang = amount(step, 23) * Math.min(1, left(step, 24) * 2.5);
    if (WRAPS.length && hang > 0.15) { // the loose end hangs from wherever the last turn has unwound to
      const [[ax, ay], [bx, by]] = WRAPS.find((w) => w[2] === 24), t = Math.min(left(step, 24), 0.86), x = lerp(ax, bx, t), y = lerp(ay, by, t);
      strap(canvas, [[x - 1, y], [x + 6 * hang, y + 5], [x + 4 * hang, y + 5 + 11 * hang], [x + 9 * hang, y + 7 + 20 * hang]], 2.3, C.gauze, 9);
    }
  };

  function draw(step, { pulse = 1 } = {}) {
    const canvas = new Canvas(W, H), skin = skinAt(step), color = amount(step, 24), gray = WEAK * (1 - color), settled = Number.isInteger(color);
    const sore = SORE.map((s, i) => ({ ...s, k: left(step, i + 1) })).filter((s) => s.k > 0), blue = sore.filter((s) => s.kind === 'bruise');
    const warm = sore.filter((s) => s.kind !== 'bruise').map((s) => ({ ...s, k: Math.min(1.25, s.k * pulse) }));
    skinFill(canvas, skin); heat(canvas, skin, warm); bruise(canvas, skin, blue);

    const once = (name, drawIt) => layer(`${id}-${name}`, drawIt);
    const k = {
      step, color, gray, once,
      // Something that never changes shape, such as bones. `at` moves it.
      still: (name, drawIt, at = [0, 0]) => canvas.draw(once(name, drawIt), ...at),
      // Muscles that never tear: gray while weak, full color at step 24. drawIt(c, colors)
      calm(name, drawIt) {
        const weak = once(`${name}-weak`, (c) => drawIt(c, dull(C.muscle, WEAK))), strong = once(`${name}-strong`, (c) => drawIt(c, C.muscle));
        weak.data.forEach((v, i) => { if (v >= 0) canvas.data[i] = color <= 0 ? v : color >= 1 ? strong.data[i] : mix(v, strong.data[i], color); });
      },
      // Torn thing number i. `see` lets the bones in layer `bones` shine through it (as they look in `from`), and `inside` clips it.
      tear(i, { see = 0, bones, from, inside, moved = TORN[i], at = '' } = {}) {
        const p = done(step, 7 + i * 3, 9 + i * 3), drawIt = (c) => (moved.a ? fan(c, moved, p, i + 1, { dull: gray }) : band(c, moved, p, i + 1));
        let sheet;
        if (Number.isInteger(p) && settled) sheet = once(`tear${i}-${p}-${color}-${at}`, drawIt); else { sheet = new Canvas(W, H); drawIt(sheet); }
        const under = see ? once(bones, () => {}) : null;
        sheet.data.forEach((v, j) => { if (v >= 0 && (!inside || inside.d[j])) canvas.data[j] = under && under.data[j] >= 0 ? mix(v, (from ?? under).data[j], see) : v; });
      },
      late() { LATE.forEach((l, i) => (Array.isArray(l) ? crack(canvas, l, amount(step, 19 + i)) : knot(canvas, l, left(step, 19 + i)))); },
    };
    def.paint(canvas, k);

    // Heat and bruises glare over the top, then the outline and the bandage.
    bruise(canvas, skin, blue.map((s) => ({ ...s, k: s.k * 0.55 })));
    heat(canvas, skin, warm, 0.34);
    const a = left(step, 5), b = left(step, 6);
    skinEdge(canvas, skin, (x, y) => isHot(x, y, a > 0.1, b > 0.1));
    dress(canvas, step);
    return canvas;
  }

  const keep = ([x, y]) => [Math.max(2, Math.min(W - 3, x)), Math.max(2, Math.min(H - 3, y))];
  function focus(step) {
    if (step <= 6) { const s = SORE[Math.max(0, step - 1)]; return { kind: 'cool', points: [[s.x, s.y], [s.x - 8, s.y + 5], [s.x + 8, s.y - 5]].map(keep) }; }
    if (step <= 18) return { kind: 'knit', points: tearPoints(TORN[Math.floor((step - 7) / 3)]).map(keep) };
    if (def.focus && step < 24) return def.focus(step);
    if (step <= 22) { const l = LATE[step - 19]; return Array.isArray(l) ? { kind: 'gold', points: l } : { kind: 'move', points: [[l.x, l.y - 6], [l.x, l.y], [l.x, l.y + 6]].map(keep) }; }
    if (step === 23) return { kind: 'free', points: WRAPS.filter((w) => w[2] === 23).map(([a, b]) => keep([lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)])) };
    return { kind: 'color', points: TORN.filter((t) => t.a).map((t) => keep([(t.a[2][0] + t.b[2][0]) / 2, (t.a[2][1] + t.b[2][1]) / 2])) };
  }
  return { draw, focus, surface: surfaceOf({ skinAt, dress, muscles: def.muscles }) };
}
