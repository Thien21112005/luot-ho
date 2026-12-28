#!/usr/bin/env node
/**
 * Zero-dependency supersampled PNG generator for LuotHo icons and master logo.
 * Produces exact-dimension RGBA PNGs matching assets/logo.svg.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUTPUTS = [
  { file: 'icons/icon-16.png', size: 16 },
  { file: 'icons/icon-48.png', size: 48 },
  { file: 'icons/icon-128.png', size: 128 },
  { file: 'assets/logo.png', size: 512 }
];

// Signed distance functions in normalized [0, 1] icon coordinates
function sdRoundedBox(px, py, cx, cy, hx, hy, r) {
  const dx = Math.abs(px - cx) - (hx - r);
  const dy = Math.abs(py - cy) - (hy - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function sdTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const edges = [
    [ax, ay, bx, by],
    [bx, by, cx, cy],
    [cx, cy, ax, ay]
  ];
  let minDistSq = Infinity;
  let s = -Infinity;
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const sign = area >= 0 ? 1 : -1;

  for (const [x0, y0, x1, y1] of edges) {
    const ex = x1 - x0;
    const ey = y1 - y0;
    const wx = px - x0;
    const wy = py - y0;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const qx = wx - ex * t;
    const qy = wy - ey * t;
    const d2 = qx * qx + qy * qy;
    if (d2 < minDistSq) minDistSq = d2;
    const cross = sign * (wx * ey - wy * ex);
    if (cross > s) s = cross;
  }
  return (s > 0 ? 1 : -1) * Math.sqrt(minDistSq);
}

function sdRoundedTriangle(px, py, ax, ay, bx, by, cx, cy, r) {
  return sdTriangle(px, py, ax, ay, bx, by, cx, cy) - r;
}

function blendOver(dst, src) {
  const sa = src[3];
  if (sa <= 0) return dst;
  const da = dst[3];
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    (src[0] * sa + dst[0] * da * (1 - sa)) / outA,
    (src[1] * sa + dst[1] * da * (1 - sa)) / outA,
    (src[2] * sa + dst[2] * da * (1 - sa)) / outA,
    outA
  ];
}

function smoothCoverage(dist, aaWidth) {
  return Math.max(0, Math.min(1, 0.5 - dist / aaWidth));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleLogo(u, v, aaWidth) {
  let color = [0, 0, 0, 0];

  // 1. Rounded-square obsidian background tile
  const bgDist = sdRoundedBox(u, v, 0.5, 0.5, 0.46, 0.46, 0.22);
  const bgCov = smoothCoverage(bgDist, aaWidth);
  if (bgCov > 0) {
    const t = Math.max(0, Math.min(1, (u + v) * 0.5));
    const r = lerp(23, 11, t);
    const g = lerp(30, 15, t);
    const b = lerp(43, 23, t);
    color = blendOver(color, [r, g, b, bgCov]);

    // Subtle rim border
    const rimDist = Math.abs(bgDist + 0.011) - 0.01;
    const rimCov = smoothCoverage(rimDist, aaWidth) * bgCov;
    if (rimCov > 0) {
      color = blendOver(color, [lerp(56, 30, t), lerp(68, 38, t), lerp(87, 52, t), rimCov]);
    }
  }

  // Shared rounded triangle geometry
  const triR = 0.036;
  const ax = 0.305, ay = 0.295;
  const bx = 0.595, by = 0.500;
  const cx = 0.305, cy = 0.705;

  // 2. Kinetic cyan shadow echo (top-left offset)
  const cyanDist = sdRoundedTriangle(u, v, ax - 0.022, ay - 0.018, bx - 0.022, by - 0.018, cx - 0.022, cy - 0.018, triR);
  const cyanCov = smoothCoverage(cyanDist, aaWidth);
  if (cyanCov > 0) {
    color = blendOver(color, [37, 244, 238, cyanCov * 0.92]);
  }

  // 3. Kinetic coral shadow echo (bottom-right offset)
  const coralDist = sdRoundedTriangle(u, v, ax + 0.022, ay + 0.018, bx + 0.022, by + 0.018, cx + 0.022, cy + 0.018, triR);
  const coralCov = smoothCoverage(coralDist, aaWidth);
  if (coralCov > 0) {
    color = blendOver(color, [254, 44, 85, coralCov * 0.92]);
  }

  // 4. Primary crisp white play triangle
  const whiteDist = sdRoundedTriangle(u, v, ax, ay, bx, by, cx, cy, triR);
  const whiteCov = smoothCoverage(whiteDist, aaWidth);
  if (whiteCov > 0) {
    color = blendOver(color, [248, 250, 252, whiteCov]);
  }

  // 5. Next-track vertical capsule bar (cyan-to-coral vertical gradient)
  const barDist = sdRoundedBox(u, v, 0.705, 0.5, 0.042, 0.232, 0.042);
  const barCov = smoothCoverage(barDist, aaWidth);
  if (barCov > 0) {
    const gt = Math.max(0, Math.min(1, (v - 0.268) / 0.464));
    const br = lerp(37, 254, gt);
    const bg = lerp(244, 44, gt);
    const bb = lerp(238, 85, gt);
    color = blendOver(color, [br, bg, bb, barCov]);
  }

  return color;
}

// Minimal CRC32 + PNG encoder (RGBA, 8-bit)
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function renderIcon(size) {
  const samples = size <= 48 ? 4 : 2;
  const aaWidth = 1.2 / size;
  const rgba = Buffer.alloc(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const u = (x + (sx + 0.5) / samples) / size;
          const v = (y + (sy + 0.5) / samples) / size;
          const [sr, sg, sb, sa] = sampleLogo(u, v, aaWidth);
          r += sr * sa;
          g += sg * sa;
          b += sb * sa;
          a += sa;
        }
      }
      const total = samples * samples;
      const outA = a / total;
      const idx = (y * size + x) * 4;
      if (outA > 0) {
        rgba[idx] = Math.round(Math.min(255, r / a));
        rgba[idx + 1] = Math.round(Math.min(255, g / a));
        rgba[idx + 2] = Math.round(Math.min(255, b / a));
        rgba[idx + 3] = Math.round(Math.min(255, outA * 255));
      }
    }
  }
  return encodePng(size, size, rgba);
}

for (const { file, size } of OUTPUTS) {
  const abs = path.resolve(file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, renderIcon(size));
  console.log(`Generated ${file} (${size}x${size})`);
}
