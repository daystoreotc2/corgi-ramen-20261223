// Corgi Astronaut Slurping Ramen in Zero Gravity.
// Procedural PNG, Node stdlib only (zlib), deterministic, no network.
// A very good boy in a bubble helmet slurps a floating bundle of ramen
// while broth droplets, peas and a shrimp drift past the Earth window.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
type RGB = [number, number, number];
const C = {
  space: [10, 16, 48] as RGB, spaceHi: [30, 44, 96] as RGB,
  nebula: [74, 52, 140] as RGB, nebula2: [24, 90, 130] as RGB,
  star: [255, 250, 220] as RGB, ink: [26, 28, 52] as RGB,
  earth: [52, 130, 220] as RGB, earthDeep: [30, 88, 180] as RGB,
  land: [74, 190, 110] as RGB, landDry: [220, 196, 110] as RGB,
  cloud: [245, 250, 255] as RGB, rim: [168, 182, 205] as RGB,
  rimDark: [96, 110, 140] as RGB, moon: [225, 228, 238] as RGB,
  moonShade: [180, 188, 208] as RGB,
  suit: [244, 247, 252] as RGB, suitShade: [196, 208, 228] as RGB,
  suitLine: [120, 138, 175] as RGB, accent: [238, 84, 74] as RGB,
  accent2: [52, 160, 220] as RGB, gold: [250, 190, 70] as RGB,
  fur: [238, 150, 62] as RGB, furDark: [206, 112, 40] as RGB,
  cream: [255, 246, 230] as RGB, pink: [250, 150, 165] as RGB,
  blush: [252, 160, 140] as RGB, tongue: [244, 110, 130] as RGB,
  glass: [170, 220, 250] as RGB,
  bowl: [214, 48, 52] as RGB, bowlDark: [160, 30, 40] as RGB,
  broth: [250, 196, 96] as RGB, noodle: [252, 224, 150] as RGB,
  noodleShade: [238, 190, 104] as RGB, eggWhite: [255, 252, 244] as RGB,
  yolk: [252, 176, 44] as RGB, nori: [30, 70, 56] as RGB,
  pea: [96, 200, 96] as RGB, shrimp: [252, 140, 110] as RGB,
  chop: [150, 96, 52] as RGB, drop: [250, 206, 120] as RGB,
};
function set(x: number, y: number, c: RGB, a = 1) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = px[i] * (1 - a) + c[0] * a;
  px[i + 1] = px[i + 1] * (1 - a) + c[1] * a;
  px[i + 2] = px[i + 2] * (1 - a) + c[2] * a;
}
function rect(x: number, y: number, w: number, h: number, c: RGB, a = 1) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c, a);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) set(x, y, c, a);
    }
}
function circle(cx: number, cy: number, r: number, c: RGB, a = 1) {
  ellipse(cx, cy, r, r, c, a);
}
// Ellipse with a chunky cartoon outline.
function blob(cx: number, cy: number, rx: number, ry: number, c: RGB, ow = 6) {
  ellipse(cx, cy, rx + ow, ry + ow, C.ink);
  ellipse(cx, cy, rx, ry, c);
}
function tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB) {
  const minX = Math.min(x1, x2, x3), maxX = Math.max(x1, x2, x3);
  const minY = Math.min(y1, y2, y3), maxY = Math.max(y1, y2, y3);
  const area = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const w1 = ((x2 - x) * (y3 - y) - (x3 - x) * (y2 - y)) / area;
      const w2 = ((x3 - x) * (y1 - y) - (x1 - x) * (y3 - y)) / area;
      const w3 = 1 - w1 - w2;
      if (w1 >= 0 && w2 >= 0 && w3 >= 0) set(x, y, c);
    }
}
function line(x1: number, y1: number, x2: number, y2: number, c: RGB, t = 6, a = 1) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let s = 0; s <= steps; s++)
    circle(x1 + (x2 - x1) * s / steps, y1 + (y2 - y1) * s / steps, t / 2, c, a);
}
// Quadratic bezier stroke — noodle strands, hoses, smiles.
function curve(x1: number, y1: number, cx: number, cy: number,
               x2: number, y2: number, c: RGB, t = 6, a = 1) {
  for (let s = 0; s <= 90; s++) {
    const u = s / 90, v = 1 - u;
    circle(v * v * x1 + 2 * v * u * cx + u * u * x2,
           v * v * y1 + 2 * v * u * cy + u * u * y2, t / 2, c, a);
  }
}
// Outlined noodle strand: dark underlay, then the noodle itself.
function noodle(x1: number, y1: number, cx: number, cy: number,
                x2: number, y2: number, t = 11) {
  curve(x1, y1, cx, cy, x2, y2, C.noodleShade, t + 5);
  curve(x1, y1, cx, cy, x2, y2, C.noodle, t);
}
function sparkle(cx: number, cy: number, r: number, c: RGB) {
  tri(cx, cy - r, cx - r * 0.22, cy, cx + r * 0.22, cy, c);
  tri(cx, cy + r, cx - r * 0.22, cy, cx + r * 0.22, cy, c);
  tri(cx - r, cy, cx, cy - r * 0.22, cx, cy + r * 0.22, c);
  tri(cx + r, cy, cx, cy - r * 0.22, cx, cy + r * 0.22, c);
  circle(cx, cy, r * 0.18, C.cream);
}
// Deterministic starfield (seeded LCG — identical bytes every run).
let seed = 20261223;
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }

// ---- Deep space: gradient, nebula wisps, stars ----
rect(0, 0, W, H, C.space);
for (let y = 0; y < H; y++) rect(0, y, W, 1, C.spaceHi, 0.55 * (1 - y / H));
ellipse(190, 830, 330, 170, C.nebula, 0.35);
ellipse(880, 700, 300, 210, C.nebula2, 0.30);
ellipse(120, 240, 240, 150, C.nebula2, 0.22);
for (let i = 0; i < 340; i++) {
  const x = rnd() * W, y = rnd() * H, r = rnd() * 2.2 + 0.6;
  circle(x, y, r, C.star, 0.45 + rnd() * 0.55);
}
for (const [sx, sy, sr] of [[96, 470, 20], [918, 452, 24], [150, 96, 16],
    [880, 920, 20], [70, 700, 15], [955, 640, 15], [640, 92, 17]] as const)
  sparkle(sx, sy, sr, C.gold);

// ---- Earth in a round spaceship window, top right ----
circle(806, 208, 158, C.ink);
circle(806, 208, 150, C.rim);
circle(806, 208, 134, C.rimDark);
circle(806, 208, 128, C.earth);
ellipse(770, 262, 96, 62, C.earthDeep, 0.55);       // ocean shading
ellipse(748, 158, 58, 40, C.land);                   // continents
ellipse(792, 196, 40, 30, C.land);
ellipse(852, 262, 52, 36, C.landDry);
ellipse(878, 168, 34, 26, C.land);
ellipse(716, 238, 30, 20, C.landDry);
for (const [cx, cy, rx] of [[742, 128, 44], [842, 214, 52], [786, 292, 40],
    [884, 300, 30], [706, 196, 30]] as const)
  ellipse(cx, cy, rx, rx * 0.32, C.cloud, 0.92);     // cloud swirls
ellipse(758, 150, 66, 44, C.cloud, 0.20);            // atmosphere sheen
for (let k = 0; k < 10; k++) {                       // window rivets
  const a = k * Math.PI / 5 + 0.31;
  circle(806 + 142 * Math.cos(a), 208 + 142 * Math.sin(a), 7, C.rimDark);
  circle(806 + 140 * Math.cos(a), 206 + 142 * Math.sin(a), 3, C.cloud);
}
// Little cratered moon, top left, watching lunch happen.
blob(140, 168, 52, 52, C.moon, 5);
circle(122, 150, 12, C.moonShade); circle(158, 186, 9, C.moonShade);
circle(166, 142, 7, C.moonShade);
ellipse(140, 168, 52, 52, C.space, 0.16);
circle(118, 146, 10, C.cloud, 0.8); circle(134, 150, 6, C.cloud, 0.8);

// ---- Backpack + air hose (behind the suit) ----
blob(252, 640, 62, 128, C.suitShade, 7);
rect(222, 560, 60, 26, C.accent); rect(222, 700, 60, 20, C.accent2);
circle(252, 640, 20, C.rim); circle(252, 640, 11, C.accent2);
curve(290, 560, 360, 500, 420, 610, C.suitLine, 22);
curve(290, 560, 360, 500, 420, 610, C.suitShade, 13);

// ---- Floating legs and boots, kicked up in zero-G ----
curve(380, 820, 300, 900, 238, 884, C.ink, 74);
curve(380, 820, 300, 900, 238, 884, C.suit, 60);
curve(560, 820, 650, 905, 722, 892, C.ink, 74);
curve(560, 820, 650, 905, 722, 892, C.suit, 60);
blob(212, 880, 52, 34, C.accent, 7); rect(168, 896, 92, 16, C.ink);
blob(752, 888, 52, 34, C.accent, 7); rect(706, 904, 92, 16, C.ink);

// ---- Spacesuit torso ----
blob(470, 700, 188, 172, C.suit, 8);
ellipse(470, 760, 132, 104, C.cream, 0.65);          // soft belly panel
ellipse(392, 640, 66, 96, C.suitShade, 0.45);        // side shading
rect(398, 634, 144, 100, C.ink);                     // chest control panel
rect(406, 642, 128, 84, C.rimDark);
circle(436, 668, 14, C.accent); circle(476, 668, 14, C.gold);
circle(516, 668, 14, C.pea);
rect(424, 694, 92, 18, C.accent2); rect(432, 699, 52, 8, C.cloud);
blob(598, 652, 30, 30, C.gold, 5);                   // mission patch
sparkle(598, 652, 17, C.accent);
rect(330, 812, 280, 30, C.accent);                   // belt
rect(330, 812, 280, 8, C.ink); rect(330, 834, 280, 8, C.ink);
blob(470, 827, 30, 20, C.gold, 5);

// ---- Arms: left paw steadies the bowl, right paw works chopsticks ----
curve(330, 660, 268, 760, 330, 812, C.ink, 76);
curve(330, 660, 268, 760, 330, 812, C.suit, 62);
curve(606, 648, 706, 620, 712, 540, C.ink, 76);
curve(606, 648, 706, 620, 712, 540, C.suit, 62);
blob(714, 528, 40, 40, C.fur, 7);                    // right paw
for (const dx of [-16, 0, 16]) line(714 + dx, 500, 714 + dx, 522, C.furDark, 6);

// ---- Corgi head inside the helmet ----
tri(330, 372, 356, 196, 448, 300, C.ink);            // ears (outlined)
tri(610, 372, 584, 196, 492, 300, C.ink);
tri(344, 358, 364, 222, 436, 302, C.fur);
tri(596, 358, 576, 222, 504, 302, C.fur);
tri(362, 336, 374, 252, 418, 304, C.pink);           // inner ears
tri(578, 336, 566, 252, 522, 304, C.pink);
blob(470, 408, 156, 134, C.fur, 8);                  // head
ellipse(470, 322, 42, 52, C.cream);                  // white blaze
ellipse(470, 472, 96, 68, C.cream);                  // muzzle
ellipse(356, 452, 34, 22, C.blush, 0.75);            // cheeks
ellipse(584, 452, 34, 22, C.blush, 0.75);
for (const ex of [404, 536]) {                       // happy shiny eyes
  circle(ex, 402, 21, C.ink);
  circle(ex + 7, 394, 7, C.cloud); circle(ex - 6, 410, 4, C.cloud);
  curve(ex - 26, 368, ex, 356, ex + 26, 368, C.furDark, 9); // brows
}
ellipse(470, 452, 30, 21, C.ink);                    // nose
ellipse(458, 445, 10, 6, C.cloud, 0.85);
ellipse(470, 502, 34, 27, [110, 36, 44]);            // open slurping mouth
ellipse(470, 516, 22, 13, C.tongue);
curve(424, 486, 440, 500, 452, 494, C.ink, 7);       // smile corners
curve(516, 486, 500, 500, 488, 494, C.ink, 7);

// ---- Bubble helmet: glass sheen, highlight, neck ring ----
circle(470, 392, 218, C.glass, 0.13);
for (let k = 0; k < 140; k++) {                      // helmet outline arc
  const a = Math.PI * (0.98 + k / 140 * 1.04);
  circle(470 + 218 * Math.cos(a), 392 + 218 * Math.sin(a), 6, C.rim);
}
curve(316, 300, 330, 210, 420, 196, C.cloud, 17, 0.75); // glass highlight
curve(600, 250, 640, 310, 632, 380, C.cloud, 11, 0.45);
ellipse(470, 598, 148, 26, C.ink);
ellipse(470, 593, 148, 24, C.rim);
ellipse(470, 589, 126, 17, C.rimDark);
for (const rx of [356, 414, 470, 526, 584]) circle(rx, 593, 7, C.gold);

// ---- The ramen bowl, held up front and centre ----
for (let y = 0; y < 128; y++) {                      // tapered bowl body
  const half = 218 - y * 0.92 - Math.max(0, y - 84) * 1.5;
  rect(470 - half, 806 + y, half * 2, 1, y < 16 ? C.bowlDark : C.bowl);
}
for (let y = 0; y < 128; y++) {                      // bowl outline + foot
  const half = 218 - y * 0.92 - Math.max(0, y - 84) * 1.5;
  circle(470 - half, 806 + y, 5, C.ink); circle(470 + half, 806 + y, 5, C.ink);
}
rect(398, 932, 144, 22, C.ink); rect(406, 936, 128, 14, C.bowlDark);
sparkle(470, 878, 30, C.gold);                       // bowl emblem
circle(382, 868, 13, C.gold); circle(558, 868, 13, C.gold);
ellipse(470, 806, 224, 58, C.ink);                   // rim
ellipse(470, 802, 216, 52, C.bowlDark);
ellipse(470, 800, 202, 45, C.broth);                 // broth surface
ellipse(408, 788, 74, 20, C.drop, 0.8);              // broth shine
blob(282, 818, 42, 38, C.fur, 7);                    // left paw on the rim
for (const dx of [-15, 0, 15]) line(282 + dx, 792, 282 + dx, 812, C.furDark, 6);
// Noodle mound swirls in the bowl.
for (const [nx, ny, nr] of [[392, 798, 42], [470, 786, 50], [548, 798, 42],
    [430, 812, 38], [512, 812, 38]] as const) {
  ellipse(nx, ny, nr, nr * 0.42, C.noodleShade);
  ellipse(nx, ny - 4, nr - 8, (nr - 8) * 0.42, C.noodle);
  curve(nx - nr + 14, ny, nx, ny - 14, nx + nr - 14, ny, C.noodleShade, 6);
}
// Toppings: halved egg, narutomaki, nori, spring onions, chili.
blob(356, 782, 36, 26, C.eggWhite, 5); circle(356, 782, 15, C.yolk);
circle(351, 777, 5, C.cream);
blob(592, 780, 30, 30, C.eggWhite, 5);
for (let k = 0; k < 26; k++) {
  const a = k / 26 * Math.PI * 3.4, rr = 3 + k * 0.72;
  circle(592 + rr * Math.cos(a), 780 + rr * Math.sin(a), 5, C.pink);
}
tri(486, 742, 552, 758, 500, 806, C.ink);            // nori sheet
tri(494, 752, 542, 762, 504, 800, C.nori);
for (const [gx, gy] of [[420, 776], [452, 820], [540, 822], [398, 816],
    [500, 772]] as const) { circle(gx, gy, 9, C.pea); circle(gx, gy, 4, C.cream); }
curve(448, 762, 470, 748, 492, 764, C.accent, 13);   // chili curl

// ---- Chopsticks lifting a noodle bundle to the mouth ----
line(756, 452, 612, 632, C.ink, 17); line(756, 452, 612, 632, C.chop, 11);
line(716, 438, 592, 640, C.ink, 17); line(716, 438, 592, 640, C.chop, 11);
ellipse(602, 648, 46, 34, C.noodleShade);            // lifted bundle
ellipse(602, 640, 40, 28, C.noodle);
for (let i = -2; i <= 2; i++)                        // strands: bundle -> mouth
  noodle(588 + i * 13, 630, 540 + i * 16, 548, 472 + i * 7, 508, 10);
for (let i = -2; i <= 2; i++)                        // strands: bundle -> bowl
  noodle(592 + i * 14, 668, 566 + i * 18, 730, 528 + i * 16, 792, 10);
noodle(470, 512, 452, 556, 470, 596, 9);             // one rogue strand

// ---- Zero-G drift: droplets, peas, shrimp, stray noodle loops ----
for (const [dx, dy, dr] of [[196, 560, 17], [838, 586, 20], [770, 776, 14],
    [238, 742, 13], [872, 430, 12], [120, 640, 11], [652, 128, 11]] as const) {
  blob(dx, dy, dr, dr, C.drop, 4);
  circle(dx - dr * 0.35, dy - dr * 0.35, dr * 0.3, C.cream, 0.9);
}
for (const [gx, gy] of [[262, 452], [796, 668], [164, 852], [884, 812]] as const) {
  blob(gx, gy, 15, 15, C.pea, 4); circle(gx - 5, gy - 5, 5, C.cream, 0.85);
}
for (let k = 0; k < 18; k++) {                       // floating shrimp curl
  const a = k / 18 * Math.PI * 1.55;
  circle(846 + 40 * Math.cos(a), 716 + 40 * Math.sin(a), 17 - k * 0.45,
         k % 3 ? C.shrimp : C.cream);
}
tri(884, 700, 924, 676, 918, 722, C.shrimp);         // shrimp tail
noodle(150, 386, 196, 340, 238, 392, 10);            // stray noodle loops
noodle(238, 392, 204, 438, 156, 424, 10);
noodle(902, 486, 946, 452, 962, 506, 10);
blob(300, 300, 26, 20, C.eggWhite, 5); circle(300, 300, 11, C.yolk); // egg
curve(660, 812, 700, 780, 676, 742, C.cloud, 9, 0.5); // steam curls
curve(268, 668, 232, 636, 254, 600, C.cloud, 9, 0.45);

// ---- PNG encoder (filter 0 rows, zlib deflate, CRC32) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit truecolour
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`entry.png ${W}x${H} ${png.length} bytes -> ${outDir}`);
