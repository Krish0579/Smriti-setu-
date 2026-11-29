#!/usr/bin/env node
/**
 * SmritiSetu — Dependency-free PWA icon generator
 * ------------------------------------------------
 * Produces 192x192 and 512x512 PNG app icons matching assets/app-icon.svg
 * (deep botanical green circle, amber bridge, terracotta Bulbuli bird)
 * using only Node's built-in zlib for PNG encoding. No external packages.
 *
 * Usage: node scripts/generate-icon.js
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'www', 'assets');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c >>> 1 ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crcBuf]);
}

function pngEncode(size, pixels) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const BG = [244, 251, 246];     // #F4FBF6 cream
const GREEN = [8, 55, 39];       // #083727 botanical deep green
const AMBER = [255, 210, 122];   // #FFD27A bridge
const TERRACOTTA = [254, 140, 88]; // #FE8C58 Bulbuli bird

function render(size) {
  const px = Buffer.alloc(size * size * 4);
  const s = size / 512;

  const set = (x, y, [r, g, b], a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    const base = a / 255;
    px[i] = Math.round(px[i] * (1 - base) + r * base);
    px[i + 1] = Math.round(px[i + 1] * (1 - base) + g * base);
    px[i + 2] = Math.round(px[i + 2] * (1 - base) + b * base);
    px[i + 3] = 255;
  };

  const inDisc = (x, y) => {
    const dx = (x - 256 * s) * 0.96;  // soft anti-aliased edge
    const dy = (y - 256 * s) * 0.96;
    return Math.sqrt(dx * dx + dy * dy) <= 190 * s;
  };
  const edge = (x, y) => {
    const d = Math.sqrt((x - 256 * s) ** 2 + (y - 256 * s) ** 2);
    return Math.max(0, Math.min(1, (190 * s + 1.2 - d) / 1.2));
  };

  // Bridge curve points inside the green disc (y = 220*s .. 300*s arc)
  const bridgeY = (x) => {
    const t = (x - 128 * s) / (384 * s - 128 * s);
    return 302 * s - 82 * s * Math.sin(Math.PI * t);
  };
  const amber = (x, y) => {
    const bx = 128 * s + (x - 128 * s);
    const by = bridgeY(bx);
    return Math.abs(y - by) < 14 * s;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Background
      set(x, y, BG);
      // Green disc with anti-aliased edge
      if (inDisc(x, y)) {
        set(x, y, GREEN);
      } else {
        const e = edge(x, y);
        if (e > 0 && e < 1) {
          set(x, y, GREEN, Math.round(e * 255));
        }
      }
      // Amber bridge
      if (amber(x, y)) set(x, y, AMBER);
    }
  }

  // Bulbuli bird (rounded triangle) at top-right inside disc
  const birdCx = 330 * s, birdCy = 190 * s;
  for (let a = 0; a < 360; a += 24) {
    const ax = birdCx + Math.cos((a * Math.PI) / 180) * 2.5;
    const ay = birdCy + Math.sin((a * Math.PI) / 180) * 2.5;
    for (let dx = -14 * s; dx <= 14 * s; dx++) {
      for (let dy = -14 * s; dy <= 14 * s; dy++) {
        const px0 = Math.round(ax + dx);
        const py0 = Math.round(ay + dy);
        const dd = Math.abs(dx) / (14 * s) + Math.abs(dy) / (14 * s);
        if (dd <= 0.85) set(px0, py0, TERRACOTTA);
      }
    }
  }

  return pngEncode(size, px);
}

mkdirSync(OUT, { recursive: true });
for (const size of [512, 192]) {
  const png = render(size);
  const file = join(OUT, `app-icon-${size}.png`);
  writeFileSync(file, png);
  console.log(`wrote ${file} (${png.length} bytes)`);
}