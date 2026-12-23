// Writes a Canvas to a PNG file (used only to make sample images).
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const chunk = (type, body) => {
  const data = Buffer.concat([Buffer.from(type), body]), out = Buffer.alloc(data.length + 8);
  out.writeUInt32BE(body.length, 0); data.copy(out, 4); out.writeUInt32BE(crc32(data) >>> 0, data.length + 4);
  return out;
};
export function savePng(file, canvas, scale = 1) {
  const W = canvas.w * scale, H = canvas.h * scale, raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = canvas.data[Math.floor(y / scale) * canvas.w + Math.floor(x / scale)], o = y * (W * 4 + 1) + 1 + x * 4;
    if (c >= 0) { raw[o] = c >> 16; raw[o + 1] = (c >> 8) & 255; raw[o + 2] = c & 255; raw[o + 3] = 255; }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
