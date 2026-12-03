// news-image-20261203 — "Sum up 3 December's world news in one image"
// Procedurally draws a newspaper front page ("THE WORLD TODAY") at 1024x1024
// covering the biggest stories of Thursday 3 December 2026, and writes it to
// /output/entry.png (or $MAKEFUN_OUTPUT_DIR). Node 22 stdlib only, no network,
// fully deterministic: the same bytes on every run.
//
// Stories (researched at build time, Thu 3 Dec 2026 ~01:05 WAT):
//  Lead: Warren Buffett, the "Oracle of Omaha", dead at 96 (Berkshire Hathaway
//        announced Tue 1 Dec; obituaries lead every front page on 3 Dec).
//  1. Russian drone/missile strikes on Ukraine kill at least 17; Kyiv hit,
//     German embassy damaged; Rubio warns the war could spill over.
//  2. US Senate unanimously passes the Epstein files bill; it goes to Trump.
//  3. Migrant boat capsizes off Mauritania: 224+ dead of 395 aboard.
//  4. Kim Jong Un meets Xi Jinping in Beijing on his first state visit.
//  Ticker: Michael Caine dead at 93; India votes to expand parliament;
//        Alaska quake tsunami warning lifted; F1 finale begins in Abu Dhabi.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

// ---------------------------------------------------------------------------
// 5x7 bitmap font (glyphs are 7 rows of 5 cells, '#' = ink). Uppercase, digits
// and the punctuation this page needs. Hand-defined in this file.
// ---------------------------------------------------------------------------
const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '##..#', '#...#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '(': ['...##', '..#..', '.#...', '.#...', '.#...', '..#..', '...##'],
  ')': ['##...', '..#..', '...#.', '...#.', '...#.', '..#..', '##...'],
  $: ['..#..', '.####', '#.#.#', '.###.', '..#.#', '####.', '..#..'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '&': ['.##..', '#..#.', '#..#.', '.#...', '#.#.#', '#..#.', '.##.#'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '+': ['.....', '..#..', '..#..', '.###.', '..#..', '..#..', '.....'],
  '*': ['.....', '.#.#.', '..#..', '#####', '..#..', '.#.#.', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
};

// Bullet: a small filled square, drawn by the text renderer for '•'.
const BULLET: string[] = ['.....', '.....', '.###.', '.###.', '.###.', '.....', '.....'];

// ---------------------------------------------------------------------------
// Framebuffer + drawing primitives (RGB, 1024x1024)
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;
const fb = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [20, 20, 20];
const WHITE: RGB = [255, 253, 246];
const RED: RGB = [155, 28, 28];
const NAVY: RGB = [31, 58, 95];
const GREY: RGB = [120, 116, 104];
const GOLD: RGB = [176, 141, 58];
const SKIN: RGB = [232, 195, 154];

function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  fb[i] = c[0]; fb[i + 1] = c[1]; fb[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) {
    for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) setPx(xx, yy, c);
  }
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r * r) setPx(x, y, c);
    }
  }
}

function ring(cx: number, cy: number, r: number, t: number, c: RGB): void {
  for (let y = cy - r - t; y <= cy + r + t; y++) {
    for (let x = cx - r - t; x <= cx + r + t; x++) {
      const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (Math.abs(d - r) <= t / 2) setPx(x, y, c);
    }
  }
}

// Bresenham line, thickness t (square brush).
function line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 1): void {
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, x = x0, y = y0;
  const half = Math.floor(t / 2);
  for (;;) {
    for (let a = -half; a <= half; a++) for (let b = -half; b <= half; b++) setPx(x + a, y + b, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}

// Scanline polygon fill (points as [x, y] pairs, integer coords).
function fillPolygon(pts: [number, number][], c: RGB): void {
  let minY = H, maxY = 0;
  for (const [, y] of pts) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  for (let y = Math.max(0, minY); y <= Math.min(H - 1, maxY); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % pts.length];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) setPx(x, y, c);
    }
  }
}

function rectBorder(x: number, y: number, w: number, h: number, c: RGB, t = 2): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

// ---------------------------------------------------------------------------
// Text: draw a string at (x, y) with integer scale; advance is 6*scale per
// glyph (5px glyph + 1px gap). Unknown glyphs render as blank.
// ---------------------------------------------------------------------------
function textWidth(s: string, scale: number): number {
  return s.length === 0 ? 0 : s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    const g = ch === '•' ? BULLET : FONT[ch];
    if (g) {
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (g[row][col] === '#') fillRect(cx + col * scale, y + row * scale, scale, scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
}

function centerText(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}

// ---------------------------------------------------------------------------
// Minimal deterministic PNG encoder (zlib deflate, filter 0 rows, CRC32)
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePng(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(fb.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Spot illustrations for the four grid panels (small, drawn, iconic)
// ---------------------------------------------------------------------------

// 1. Ukraine: missile streaking down over a city skyline.
function iconMissile(cx: number, cy: number): void {
  // skyline
  fillRect(cx - 58, cy + 8, 14, 14, INK);
  fillRect(cx - 40, cy + 2, 12, 20, INK);
  fillRect(cx - 24, cy + 12, 16, 10, INK);
  fillRect(cx - 4, cy + 6, 12, 16, INK);
  fillRect(cx + 12, cy + 12, 14, 10, INK);
  fillRect(cx + 30, cy + 4, 12, 18, INK);
  fillRect(cx + 46, cy + 12, 12, 10, INK);
  // missile body (diagonal) + streaks — thick so it reads at a glance
  line(cx - 52, cy - 26, cx - 18, cy - 6, RED, 8);
  fillPolygon([[cx - 20, cy - 8], [cx - 6, cy - 2], [cx - 14, cy + 4]], RED);
  line(cx - 58, cy - 18, cx - 34, cy - 8, GREY, 3);
  line(cx - 56, cy - 30, cx - 36, cy - 20, GREY, 3);
  // burst: larger gold core with a red ring so the impact reads clearly
  fillCircle(cx - 2, cy + 2, 7, RED);
  fillCircle(cx - 2, cy + 2, 4, GOLD);
}

// 2. Epstein bill: US Capitol dome.
function iconCapitol(cx: number, cy: number): void {
  fillRect(cx - 52, cy + 14, 104, 8, INK); // base
  fillRect(cx - 40, cy + 4, 8, 10, INK);
  fillRect(cx - 20, cy + 4, 8, 10, INK);
  fillRect(cx - 4, cy + 4, 8, 10, INK);
  fillRect(cx + 12, cy + 4, 8, 10, INK);
  fillRect(cx + 32, cy + 4, 8, 10, INK);
  fillRect(cx - 46, cy + 2, 92, 3, INK);
  // dome: widest at its base, narrowing to the top
  for (let dy = 0; dy <= 16; dy++) {
    const half = Math.round(Math.sqrt(Math.max(0, 16 * 16 - (16 - dy) * (16 - dy))) * 1.5);
    fillRect(cx - half, cy - 16 + dy, half * 2, 2, INK);
  }
  line(cx, cy - 18, cx, cy - 26, INK, 2);
  fillRect(cx + 2, cy - 28, 12, 7, RED); // flag
}

// 3. Mauritania boat: hull on waves.
function iconBoat(cx: number, cy: number): void {
  fillPolygon([[cx - 48, cy - 6], [cx + 48, cy - 6], [cx + 34, cy + 10], [cx - 34, cy + 10]], INK);
  line(cx, cy - 6, cx, cy - 24, INK, 3);
  fillPolygon([[cx + 2, cy - 24], [cx + 26, cy - 8], [cx + 2, cy - 8]], RED);
  // waves
  for (let w = 0; w < 3; w++) {
    const y = cy + 14 + w * 7;
    for (let x = cx - 56; x <= cx + 56; x += 2) {
      const yy = y + Math.round(Math.sin((x - cx) / 9 + w) * 2);
      setPx(x, yy, NAVY);
      setPx(x, yy + 1, NAVY);
    }
  }
}

// 4. Kim–Xi: two flags (China red, North Korea blue/red) on poles.
function iconFlags(cx: number, cy: number): void {
  // China flag, left
  line(cx - 52, cy - 26, cx - 52, cy + 22, INK, 3);
  fillRect(cx - 50, cy - 26, 32, 20, RED);
  for (let s = 0; s < 5; s++) fillRect(cx - 46 + (s % 3) * 6, cy - 22 + Math.floor(s / 3) * 6, 3, 3, GOLD);
  // North Korea flag, right
  line(cx + 18, cy - 26, cx + 18, cy + 22, INK, 3);
  fillRect(cx + 20, cy - 26, 32, 20, NAVY);
  fillRect(cx + 20, cy - 19, 32, 6, RED);
  fillRect(cx + 20, cy - 26, 32, 3, NAVY);
  fillCircle(cx + 36, cy - 16, 4, WHITE);
}

// ---------------------------------------------------------------------------
// Portrait silhouette for the lead story (Buffett): head, glasses, suit, tie.
// Drawn inside the icon box (x 56..340, y 192..532).
// ---------------------------------------------------------------------------
function drawPortrait(): void {
  const cx = 198;
  // shoulders (suit)
  fillPolygon([[92, 532], [304, 532], [252, 408], [144, 408]], NAVY);
  // shirt triangle
  fillPolygon([[168, 408], [228, 408], [198, 452]], WHITE);
  // tie
  fillPolygon([[190, 412], [206, 412], [202, 462], [198, 486], [194, 462]], RED);
  // neck + head
  fillRect(182, 356, 32, 54, SKIN);
  fillCircle(cx, 300, 60, SKIN);
  // grey hair: cap arc on top of the head
  fillCircle(cx, 292, 60, [214, 210, 198]);
  fillCircle(cx, 306, 56, SKIN);
  // glasses: two rings + bridge
  ring(172, 302, 17, 4, INK);
  ring(224, 302, 17, 4, INK);
  line(189, 302, 207, 302, INK, 3);
  line(155, 300, 140, 296, INK, 3);
  line(241, 300, 256, 296, INK, 3);
  // gentle smile
  for (let a = 0; a <= 20; a++) {
    const t = (a / 20) * Math.PI;
    setPx(Math.round(cx - 18 + a * 1.8), Math.round(338 + Math.sin(t) * 6), INK);
    setPx(Math.round(cx - 18 + a * 1.8), Math.round(339 + Math.sin(t) * 6), INK);
  }
}

// ---------------------------------------------------------------------------
// Page layout (1024x1024)
// ---------------------------------------------------------------------------
function drawPage(): void {
  fillRect(0, 0, W, H, PAPER);
  rectBorder(24, 24, 976, 976, INK, 3);

  // ---- Masthead ----
  centerText(512, 46, 'THE WORLD TODAY', 8, INK);
  fillRect(64, 116, 896, 2, INK);
  centerText(512, 126, 'THURSDAY 3 DECEMBER 2026', 4, RED);
  fillRect(64, 162, 896, 3, INK);
  fillRect(64, 168, 896, 1, INK);

  // ---- Lead story panel ----
  const LX = 40, LY = 182, LW = 944, LH = 366;
  fillRect(LX, LY, LW, LH, WHITE);
  rectBorder(LX, LY, LW, LH, INK, 3);
  // portrait box
  fillRect(56, 198, 284, 334, PAPER);
  rectBorder(56, 198, 284, 334, INK, 2);
  drawPortrait();
  // lead text
  const TX = 368;
  drawText(TX, 206, 'OBITUARY  -  1930-2026', 4, RED);
  drawText(TX, 246, 'BUFFETT', 10, INK);
  drawText(TX, 326, 'DEAD AT 96', 10, RED);
  fillRect(TX, 404, 580, 2, INK);
  drawText(TX, 420, 'BERKSHIRE HATHAWAY TITAN', 3, INK);
  drawText(TX, 448, 'DIED PEACEFULLY IN OMAHA', 3, INK);
  drawText(TX, 476, 'THE WORLD MOURNS A LEGEND', 3, INK);

  // ---- Four story panels (2x2 grid) ----
  const panels = [
    { x: 40, y: 564, icon: iconMissile, h1: 'RUSSIA STRIKES', h2: 'KILL 17 IN KYIV', sub: 'GERMAN EMBASSY HIT' },
    { x: 520, y: 564, icon: iconCapitol, h1: 'EPSTEIN FILES', h2: 'BILL TO TRUMP', sub: 'SENATE VOTES YES' },
    { x: 40, y: 748, icon: iconBoat, h1: 'BOAT DISASTER', h2: '224 DEAD', sub: 'OFF MAURITANIA' },
    { x: 520, y: 748, icon: iconFlags, h1: 'KIM MEETS XI', h2: 'IN BEIJING', sub: 'FIRST STATE VISIT' },
  ];
  for (const p of panels) {
    fillRect(p.x, p.y, 464, 168, WHITE);
    rectBorder(p.x, p.y, 464, 168, INK, 2);
    p.icon(p.x + 232, p.y + 30);
    fillRect(p.x + 24, p.y + 56, 416, 1, GREY);
    centerText(p.x + 232, p.y + 66, p.h1, 4, INK);
    centerText(p.x + 232, p.y + 100, p.h2, 4, INK);
    centerText(p.x + 232, p.y + 138, p.sub, 3, RED);
  }

  // ---- Footer ticker ----
  fillRect(64, 932, 896, 1, INK);
  centerText(512, 944, 'ALSO: MICHAEL CAINE DEAD AT 93', 3, INK);
  centerText(512, 970, 'INDIA EXPANDS PARLIAMENT * F1 FINALE IN ABU DHABI', 3, INK);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
function main(): void {
  drawPage();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, 'entry.png');
  writeFileSync(outPath, png);
  console.log(`wrote ${outPath} (${png.length} bytes, ${W}x${H})`);
}

main();
