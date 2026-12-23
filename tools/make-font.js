// Builds fonts/body-pixel.ttf, the app's pixel typeface, from the dot patterns below.
// Run: node tools/make-font.js
import { writeFileSync, mkdirSync } from 'node:fs';

// Five columns per character, from space to z. In each column the lowest bit is the top dot; the 8th bit hangs below the line.
const DOTS = `0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0000070000 001C224100 0041221C00 2A1C7F1C2A 08083E0808
0080603000 0808080808 0060600000 2010080402 3E4141413E 00427F4000 6251494946 2241494936 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E
0000360000 0080360000 0814224100 1414141414 0041221408 0201510906 3E415D594E 7E1111117E 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E4149497A
7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 01017F0101 3F4040403F
1F2040201F 3F4038403F 6314081463 0304780403 6151494543 007F414100 0204081020 0041417F00 0402010204 8080808080 0001020400
2054545478 7F48444438 3844444428 384444487F 3854545418 087E090102 18A4A4A47C 7F08040478 00447D4000 4080847D00 7F10284400 00417F4000 7C04180478 7C08040478
3844444438 FC24242418 18242418FC 7C08040408 4854545424 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 1CA0A0A07C 4464544C44`.split(/\s+/);

const PX = 100, CELL = DOTS.map((hex) => (hex.length === 10 ? hex : hex.replace(/^(.{6})(.*)$/, (_, a, b) => a + b)).match(/../g).map((h) => parseInt(h, 16)));
const glyphs = [{ adv: 6, rects: [[0, 0, 5, 7]] }];
CELL.forEach((cols, code) => {
  if (code === 0) { glyphs.push({ adv: 3, rects: [] }); return; }
  const from = cols.findIndex((c) => c), to = cols.findLastIndex((c) => c);
  const rects = [];
  for (let row = 0; row < 8; row++) for (let c = from; c <= to; c++) {
    if (!((cols[c] >> row) & 1)) continue;
    let end = c; while (end < to && (cols[end + 1] >> row) & 1) end++;
    rects.push([c - from, 6 - row, end - from + 1, 7 - row]); // x1, y1, x2, y2 in dots, y up from the baseline
    c = end;
  }
  glyphs.push({ adv: to - from + 2, rects });
});

const u16 = (...n) => { const b = Buffer.alloc(n.length * 2); n.forEach((v, i) => b.writeUInt16BE(v & 0xffff, i * 2)); return b; };
const u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32BE(v >>> 0, i * 4)); return b; };
const pad = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);

const outlines = glyphs.map(({ rects }) => {
  if (!rects.length) return Buffer.alloc(0);
  const pts = rects.flatMap(([a, b, c, d]) => [[a, b], [a, d], [c, d], [c, b]].map(([x, y]) => [x * PX, y * PX]));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), delta = (v) => v.map((n, i) => n - (i ? v[i - 1] : 0));
  return pad(Buffer.concat([u16(rects.length, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)), u16(...rects.map((_, i) => i * 4 + 3)), u16(0),
    Buffer.alloc(pts.length, 1), u16(...delta(xs)), u16(...delta(ys))]));
});
const loca = [0]; outlines.forEach((o) => loca.push(loca.at(-1) + o.length));
const n = glyphs.length, lastCode = 32 + CELL.length - 1, maxPts = Math.max(...glyphs.map((g) => g.rects.length)) * 4;
const names = [[1, 'Body Pixel'], [2, 'Regular'], [3, 'Body Pixel 1'], [4, 'Body Pixel'], [5, 'Version 1.0'], [6, 'BodyPixel-Regular']].map(([id, t]) => [id, Buffer.from(t, 'utf16le').swap16()]);
let off = 0;
const name = Buffer.concat([u16(0, names.length, 6 + names.length * 12), ...names.map(([id, t]) => { const r = u16(3, 1, 0x409, id, t.length, off); off += t.length; return r; }), ...names.map(([, t]) => t)]);
// Characters: space to z, plus the curly apostrophe, which reuses the straight one.
const segs = [[32, lastCode, 1 - 32], [0x2019, 0x2019, 8 - 0x2019], [0xffff, 0xffff, 1]], k = segs.length;
const sub = Buffer.concat([u16(4, 16 + k * 8, 0, k * 2, 4, 1, k * 2 - 4), u16(...segs.map((s) => s[1])), u16(0), u16(...segs.map((s) => s[0])), u16(...segs.map((s) => s[2])), u16(...segs.map(() => 0))]);
const maxAdv = Math.max(...glyphs.map((g) => g.adv)) * PX;
const head = Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, 1000), u32(0, 0, 0, 0), u16(0, -PX, 5 * PX, 7 * PX, 0, 10, 2, 1, 0)]);
const tables = {
  'OS/2': Buffer.concat([u16(4, 500, 400, 5, 0, 300, 300, 0, 0, 300, 300, 0, 300, 50, 300, 0), Buffer.alloc(10), u32(1, 0, 0, 0), Buffer.from('BODY'), u16(0x40, 32, 0x2019, 800, -200, 0, 800, 200), u32(1, 0), u16(500, 700, 0, 32, 1)]),
  cmap: Buffer.concat([u16(0, 1, 3, 1), u32(12), sub]),
  glyf: Buffer.concat(outlines), head,
  hhea: Buffer.concat([u32(0x10000), u16(800, -200, 0, maxAdv, 0, 0, 5 * PX, 1, 0, 0, 0, 0, 0, 0, 0, n)]),
  hmtx: u16(...glyphs.flatMap((g) => [g.adv * PX, 0])), loca: u32(...loca),
  maxp: Buffer.concat([u32(0x10000), u16(n, maxPts, maxPts / 4, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)]), name,
  post: Buffer.concat([u32(0x30000, 0), u16(-100, 50), u32(0, 0, 0, 0, 0)]),
};
const sum = (b) => { let s = 0; const p = pad(b); for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };
const tags = Object.keys(tables).sort(), t = tags.length, pow = 2 ** Math.floor(Math.log2(t));
let at = 12 + t * 16; const dir = [], body = [];
for (const tag of tags) { const b = tables[tag]; dir.push(Buffer.from(tag), u32(sum(b), at, b.length)); body.push(pad(b)); at += pad(b).length; if (tag === 'head') head.at = at - pad(b).length; }
const font = Buffer.concat([u32(0x10000), u16(t, pow * 16, Math.log2(pow), t * 16 - pow * 16), ...dir, ...body]);
font.writeUInt32BE((0xb1b0afba - sum(font)) >>> 0, head.at + 8);
mkdirSync(new URL('../fonts/', import.meta.url), { recursive: true });
writeFileSync(new URL('../fonts/body-pixel.ttf', import.meta.url), font);
console.log('fonts/body-pixel.ttf', font.length, 'bytes,', n, 'glyphs; odd cells:', DOTS.filter((d) => d.length !== 10).join(' ') || 'none');
