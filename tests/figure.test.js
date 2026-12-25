// The detailed body on the main screen: its shapes, taps, colors and moving parts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as F from '../art/figure.js';
import { shape } from '../art/figure/shape.js';
import { savePng } from '../samples/png.js';
import { PARTS, sectionOf, sideOf } from '../data/sections.js';

const VIEWS = ['front', 'back'], packed = Object.fromEntries(VIEWS.map((v) => [v, shape(v)])); for (const v of VIEWS) F.usePacked(v, packed[v]);
const differ = (a, b) => a.data.reduce((n, v, i) => n + (v !== b.data[i]), 0);

test('the stored pictures are up to date (node tools/make-figure.js)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'figure-'));
  for (const v of VIEWS) for (const [name, data] of [[v, packed[v].muscles], [`${v}-under`, packed[v].under]]) { savePng(join(dir, `${name}.png`), { w: F.W, h: F.H, data }, 1); assert.ok(readFileSync(join(dir, `${name}.png`)).equals(readFileSync(new URL(`../art/figure/${name}.png`, import.meta.url))), name); }
  rmSync(dir, { recursive: true });
});

test('every part can be tapped, on the correct side, and its dot sits on it', () => {
  for (const part of PARTS) {
    const s = sectionOf(part), side = sideOf(part); assert.ok(F.bodyPlace(s.view, s.id, side)?.pixels.length > 300, part);
    for (const view of VIEWS) { const place = F.bodyPlace(view, s.id, side); if (!place?.pixels.length) continue; for (const [x, y] of [place.marker, ...place.pixels.filter((_, i) => i % 97 === 0)]) { const h = F.bodyHit(view, x, y); assert.ok(h.section === s.id && h.side === side, `${view} ${part}`); } }
    if (s.paired) assert.equal(F.bodyPlace(s.view, s.id, side).marker[0] < F.MID, (s.view === 'front') === (side === 'right'), part);
  }
});

test('the yellow outline goes all the way around every section', () => {
  for (const view of VIEWS) for (const part of PARTS) {
    const lines = F.bodyOutline(view, sectionOf(part).id, sideOf(part)), ends = new Map(); if (!F.bodyArea(view, sectionOf(part).id, sideOf(part)).length) continue;
    for (const [x1, y1, x2, y2] of lines) for (const k of [`${x1},${y1}`, `${x2},${y2}`]) ends.set(k, (ends.get(k) ?? 0) + 1);
    assert.ok(lines.length > 3 && [...ends.values()].every((n) => n % 2 === 0), `${view} ${part}`);
  }
});

test('colors change with the level, only in their own section', () => {
  for (const real of [false, true]) { const a = F.drawFigure('front', () => 6, { real }), b = F.drawFigure('front', (id) => (id === 'chest' ? 18 : 6), { real }), mine = new Set(F.bodyArea('front', 'chest').map(([x, y]) => y * F.W + x)); assert.ok(differ(a, b) > 2000); a.data.forEach((v, i) => { if (v !== b.data[i]) assert.ok(mine.has(i)); }); }
  F.drawFigure('back', () => null); F.drawFigure('back', () => 11.5, { real: true });
});

// All sections at the same step in one drawing, and what changes between two drawings in the area of every part.
const all = (view, step, t = 0.3) => F.drawAlive(F.drawFigure(view, () => step, { real: true }), view, () => step, t), plain = (view, step) => F.drawFigure(view, () => step, { real: true });
const mine = PARTS.map((part) => { const s = sectionOf(part), area = F.bodyArea(s.view, s.id, sideOf(part)).map(([x, y]) => y * F.W + x); return { part, view: s.view, area, size: area.length }; });
const seen = (a, b, area) => { let n = 0; for (const i of area) { const v = a.data[i], w = b.data[i]; if (v !== w && Math.abs((v >> 16) - (w >> 16)) + Math.abs(((v >> 8) & 255) - ((w >> 8) & 255)) + Math.abs((v & 255) - (w & 255)) > 40) n++; } return n; };

test('the real body: hurt at first, clean when healed, metal later, and the loop has no jump', () => {
  for (const view of VIEWS) {
    const parts = mine.filter((m) => m.view === view), healed = plain(view, 24), hurt = all(view, 0), calm = all(view, 24), full = all(view, 48), bare = plain(view, 48);
    for (const { part, area, size } of parts) { assert.ok(seen(hurt, healed, area) > size * 0.6, `${part}: injuries`); assert.ok(seen(calm, healed, area) < size * 0.05, `${part}: healed`); assert.ok(seen(full, healed, area) > size * 0.6, `${part}: evolved`); assert.ok(seen(full, bare, area) > size * 0.05, `${part}: titanium`); }
    for (const step of [0, 12, 20, 30, 48]) { const a = all(view, step, 0), b = all(view, step, 0.99999), c = all(view, step, 0.4); for (const { part, area } of parts) { const jump = seen(a, b, area), moved = seen(a, c, area); assert.ok(jump < 40 || jump < moved * 0.08, `${part} step ${step}: jumps ${jump}, moves ${moved}`); if (step === 0 || step === 48) assert.ok(moved > 10, `${part} step ${step}: moves`); } }
  }
});

test('each of the 48 steps of every section can be seen on the real body', () => {
  const weak = [];
  for (const view of VIEWS) { let before = all(view, 0); for (let step = 1; step <= 48; step++) { const now = all(view, step); for (const { part, area } of mine) if (sectionOf(part).view === view) { const n = seen(before, now, area); if (n < 12) weak.push(`${part} step ${step}: ${n}`); } before = now; } }
  assert.deepEqual(weak, []);
});
