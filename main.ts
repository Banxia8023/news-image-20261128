// main.ts — "The World Today": Saturday 28 November 2026 in one image.
// Entry for make.fun news-image-20261128.
//
// Node 22, standard library only. Draws a 1024x1024 newspaper front page and
// writes it to <output>/entry.png (MAKEFUN_OUTPUT_DIR, else /output). The text
// is rendered with a 1-bit 5x7 bitmap font embedded below, and the PNG is
// encoded by hand with the standard library, so the program needs no network
// and no installed fonts, and two runs write identical bytes.
//
// The page names the day at the top and summarises the stories reported on
// 28 November 2026: the blast beside a school in Kunar, Afghanistan; the
// record drone night over Russia and Ukraine; Taiwan's local elections under
// Chinese pressure; the Victoria election in Australia; the missile stopped
// over Riyadh; the Shakahola cult verdict in Kenya; and the strike that
// killed two MSF staff in Gaza.

import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 bits, written as strings so the
// shapes stay readable: "#" is a set pixel, "." is clear.
// ---------------------------------------------------------------------------
type Glyph = string[];

const FONT: Record<string, Glyph> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10100", "11000", "10100", "10010", "10001"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "00000", "11110", "10001", "10001", "11110", "10000"],
  q: ["00000", "00000", "01111", "10001", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11100", "01000", "01000", "01001", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  ":": ["00000", "01100", "00000", "00000", "00000", "01100", "00000"],
  ";": ["00000", "01100", "00000", "00000", "01100", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
  ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
};

// ---------------------------------------------------------------------------
// Framebuffer and drawing primitives (RGB, row-major).
// ---------------------------------------------------------------------------
type RGB = [number, number, number];

const PAPER: RGB = [244, 239, 228];
const NAVY: RGB = [15, 42, 68];
const GOLD: RGB = [242, 183, 5];
const INK: RGB = [22, 33, 43];
const BODY: RGB = [51, 51, 51];
const MUTED: RGB = [90, 107, 122];
const WHITE: RGB = [255, 255, 255];
const RED: RGB = [192, 57, 43];
const PURPLE: RGB = [125, 60, 152];
const OCHRE: RGB = [185, 119, 14];
const TEAL: RGB = [17, 122, 101];
const SLATE: RGB = [46, 64, 83];
const BLUE: RGB = [26, 82, 118];
const LIGHTGOLD: RGB = [200, 214, 226];

const px = new Uint8Array(W * H * 3);

function fill(color: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = color[0];
    px[i * 3 + 1] = color[1];
    px[i * 3 + 2] = color[2];
  }
}

function rect(x: number, y: number, w: number, h: number, color: RGB): void {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w);
  const y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const i = (yy * W + xx) * 3;
      px[i] = color[0];
      px[i + 1] = color[1];
      px[i + 2] = color[2];
    }
  }
}

function setPixel(x: number, y: number, color: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = color[0];
  px[i + 1] = color[1];
  px[i + 2] = color[2];
}

// Bresenham line, for the globe motif.
function line(x0: number, y0: number, x1: number, y1: number, color: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    setPixel(x, y, color);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

// Midpoint circle outline.
function circle(cx: number, cy: number, r: number, color: RGB): void {
  let x = r;
  let y = 0;
  let err = 0;
  while (x >= y) {
    setPixel(cx + x, cy + y, color);
    setPixel(cx + y, cy + x, color);
    setPixel(cx - y, cy + x, color);
    setPixel(cx - x, cy + y, color);
    setPixel(cx - x, cy - y, color);
    setPixel(cx - y, cy - x, color);
    setPixel(cx + y, cy - x, color);
    setPixel(cx + x, cy - y, color);
    y += 1;
    if (err <= 0) {
      err += 2 * y + 1;
    } else {
      x -= 1;
      err -= 2 * x + 1;
    }
  }
}

// ---------------------------------------------------------------------------
// Text. One glyph cell is 5 wide plus 1 of spacing; scale multiplies both.
// bold draws a second pass shifted one pixel right, thickening the strokes.
// ---------------------------------------------------------------------------
function textWidth(text: string, scale: number, tight = false): number {
  const adv = tight ? 5 * scale + 1 : 6 * scale;
  return text.length * adv - (tight ? 1 : scale);
}

function drawText(
  x: number,
  y: number,
  text: string,
  scale: number,
  color: RGB,
  bold = false,
  tight = false,
): void {
  const adv = tight ? 5 * scale + 1 : 6 * scale;
  let cx = x;
  for (const ch of text) {
    const g = FONT[ch] ?? FONT["?"];
    for (let r = 0; r < 7; r++) {
      const row = g[r];
      for (let c = 0; c < 5; c++) {
        if (row[c] === "1") {
          rect(cx + c * scale, y + r * scale, scale, scale, color);
          if (bold) {
            rect(cx + c * scale + 1, y + r * scale, scale, scale, color);
          }
        }
      }
    }
    cx += adv;
  }
}

function wrapText(text: string, scale: number, maxW: number, tight = false): string[] {
  const adv = tight ? 5 * scale + 1 : 6 * scale;
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? cur + " " + word : word;
    if (next.length * adv <= maxW) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawWrapped(
  x: number,
  y: number,
  text: string,
  scale: number,
  color: RGB,
  maxW: number,
  leading: number,
  bold = false,
): number {
  const lines = wrapText(text, scale, maxW);
  let yy = y;
  for (const ln of lines) {
    drawText(x, yy, ln, scale, color, bold);
    yy += leading;
  }
  return yy;
}

// ---------------------------------------------------------------------------
// Minimal deterministic PNG encoder: 8-bit RGB, filter 0 on every scanline,
// zlib level 9. No timestamps anywhere, so identical input gives identical bytes.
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

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// The page: a newspaper front page for Saturday 28 November 2026.
// ---------------------------------------------------------------------------
interface Story {
  color: RGB;
  tag: string;
  head: string;
  body: string;
}

const LEAD_HEAD = "Blast beside Afghan school kills seven pupils";
const LEAD_BODY =
  "An explosion at a depot storing mining explosives beside a middle school " +
  "in Asadabad, Kunar, killed seven pupils and hurt about 97 people. " +
  "Officials blame negligence at the depot.";

const CARDS: Story[] = [
  {
    color: NAVY,
    tag: "EUROPE - CONFLICT",
    head: "Russia claims record 1,246 drones downed",
    body:
      "Moscow says its defences shot down 1,246 Ukrainian drones overnight; " +
      "Kyiv offers a Black Sea ceasefire.",
  },
  {
    color: PURPLE,
    tag: "ASIA - POLITICS",
    head: "Taiwan votes as China sends warplanes",
    body:
      "Local polls in 22 cities and counties, plus a vote on nuclear power, " +
      "as Chinese warplanes circled the island.",
  },
  {
    color: TEAL,
    tag: "AUSTRALIA - POLITICS",
    head: "Victoria turns after 12 years of Labor",
    body:
      "The conservatives won a landslide; Jess Wilson will be the first " +
      "popularly elected female premier.",
  },
  {
    color: SLATE,
    tag: "MIDDLE EAST - CONFLICT",
    head: "Saudi defences stop missile over Riyadh",
    body:
      "A Houthi cruise missile aimed at Riyadh was shot down, the third " +
      "weapon fired at the kingdom in 72 hours.",
  },
  {
    color: OCHRE,
    tag: "AFRICA - JUSTICE",
    head: "Cult leader guilty over 123 deaths",
    body:
      "A Kenyan court convicted Paul Mackenzie of manslaughter after he told " +
      "his followers to fast to death.",
  },
  {
    color: BLUE,
    tag: "MIDDLE EAST - CONFLICT",
    head: "Israeli strike kills two MSF staff",
    body:
      "The army acknowledged a strike in Gaza City that killed two guards of " +
      "the medical charity MSF.",
  },
];

const ALSO =
  "Also: Peru helicopter crash kills 8; Germany passes record budget; Spain votes Sunday.";

function drawCard(s: Story, x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, WHITE);
  rect(x, y, w, 5, s.color);
  const tx = x + 16;
  let ty = y + 14;
  const tagW = textWidth(s.tag, 2) + 20;
  rect(tx, ty, tagW, 24, s.color);
  drawText(tx + 10, ty + 4, s.tag, 2, WHITE, true);
  ty += 34;
  const headEnd = drawWrapped(tx, ty, s.head, 3, INK, w - 32, 26, true);
  drawWrapped(tx, headEnd + 6, s.body, 2, BODY, w - 32, 16);
}

function drawPage(): void {
  fill(PAPER);

  // ---- masthead ----
  rect(0, 0, W, 168, NAVY);
  drawText(36, 24, "WORLD NEWS - IN ONE IMAGE", 2, GOLD, true);
  drawText(36, 52, "The World Today", 7, WHITE, true);
  drawText(36, 116, "Saturday, 28 November 2026", 3, WHITE, true);
  drawText(
    36,
    148,
    "The day's most consequential stories, from every region.",
    2,
    LIGHTGOLD,
  );
  // small globe beside the masthead: circle with equator and meridian
  circle(928, 84, 42, GOLD);
  circle(928, 84, 41, GOLD);
  line(886, 84, 970, 84, GOLD);
  line(928, 42, 928, 126, GOLD);

  // ---- lead story ----
  const lx = 28;
  const ly = 184;
  const lw = W - 56;
  rect(lx, ly, lw, 170, WHITE);
  rect(lx, ly, 8, 170, RED);
  const ltx = lx + 24;
  const leadTag = "AFGHANISTAN - DISASTER";
  rect(ltx, ly + 16, textWidth(leadTag, 2) + 20, 24, RED);
  drawText(ltx + 10, ly + 20, leadTag, 2, WHITE, true);
  const headEnd = drawWrapped(ltx, ly + 50, LEAD_HEAD, 4, INK, lw - 48, 30, true);
  drawWrapped(ltx, headEnd + 8, LEAD_BODY, 2, BODY, lw - 48, 16);

  // ---- six stories ----
  const gx = 28;
  const gy = 370;
  const gap = 14;
  const cw = (W - 56 - gap) / 2;
  const ch = 176;
  for (let i = 0; i < CARDS.length; i++) {
    const r = Math.floor(i / 2);
    const c = i % 2;
    drawCard(CARDS[i], gx + c * (cw + gap), gy + r * (ch + gap), cw, ch);
  }

  // ---- also strip and footer ----
  const ay = 940;
  drawText(28, ay, ALSO, 2, MUTED, false, true);
  rect(28, 972, W - 56, 2, MUTED);
  const foot = "All stories were reported on Saturday 28 November 2026.";
  drawText((W - textWidth(foot, 2)) / 2, 986, foot, 2, MUTED);
}

function main(): void {
  drawPage();
  const png = encodePNG();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/entry.png`, png);
  console.log(`wrote ${outDir}/entry.png (${png.length} bytes, ${W}x${H})`);
}

main();


