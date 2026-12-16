// Minimal PNG decode/encode for the icon build (no dependencies). Decodes 8-bit RGB/RGBA
// non-interlaced PNGs (what headless Chrome writes); encodes as small as zlib allows: RGB when the
// image is opaque, indexed when it has ≤ 256 colours, per-row filter by the minimum-sum heuristic.
import { deflateSync, inflateSync } from "node:zlib";

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// → [{ type, data }] of a PNG buffer; throws on a bad signature
export function chunks(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG");
  const out = [];
  for (let at = 8; at + 8 <= buf.length; ) {
    const length = buf.readUInt32BE(at);
    out.push({ type: buf.toString("latin1", at + 4, at + 8), data: buf.subarray(at + 8, at + 8 + length) });
    at += 12 + length;
  }
  return out;
}

// → { width, height, bitDepth, colorType } from the IHDR chunk
export function pngInfo(buf) {
  const ihdr = chunks(buf).find((c) => c.type === "IHDR");
  if (!ihdr) throw new Error("PNG without IHDR");
  const d = ihdr.data;
  return { width: d.readUInt32BE(0), height: d.readUInt32BE(4), bitDepth: d[8], colorType: d[9] };
}

const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

// PNG buffer → { width, height, rgba: Uint8Array } (8-bit RGB, RGBA or indexed; not interlaced)
export function decodePng(buf) {
  const { width, height, bitDepth, colorType } = pngInfo(buf);
  const all = chunks(buf);
  const bpp = { 2: 3, 3: 1, 6: 4 }[colorType];
  if (bitDepth !== 8 || !bpp || all.find((c) => c.type === "IHDR").data[12])
    throw new Error("only 8-bit RGB/RGBA/indexed, non-interlaced");
  const raw = inflateSync(Buffer.concat(all.filter((c) => c.type === "IDAT").map((c) => c.data)));
  const stride = width * bpp;
  const pixels = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? pixels[y * stride + x - bpp] : 0;
      const b = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? pixels[(y - 1) * stride + x - bpp] : 0;
      const predictor = [0, a, b, (a + b) >> 1, paeth(a, b, c)][filter];
      if (predictor === undefined) throw new Error(`bad PNG filter ${filter}`);
      pixels[y * stride + x] = (line[x] + predictor) & 0xff;
    }
  }
  if (bpp === 4) return { width, height, rgba: pixels };
  const plte = all.find((c) => c.type === "PLTE")?.data;
  const trns = all.find((c) => c.type === "tRNS")?.data;
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    if (bpp === 3) rgba.set(pixels.subarray(i * 3, i * 3 + 3), i * 4);
    else rgba.set(plte.subarray(pixels[i] * 3, pixels[i] * 3 + 3), i * 4);
    rgba[i * 4 + 3] = bpp === 1 && trns && pixels[i] < trns.length ? trns[pixels[i]] : 255;
  }
  return { width, height, rgba };
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "latin1");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

// Filters every row five ways and keeps the one with the smallest sum of |signed bytes|
function filterRows(pixels, stride, height, bpp) {
  const out = Buffer.alloc((stride + 1) * height);
  const candidate = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    let best = Infinity;
    for (let f = 0; f < 5; f++) {
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? pixels[y * stride + x - bpp] : 0;
        const b = y > 0 ? pixels[(y - 1) * stride + x] : 0;
        const c = x >= bpp && y > 0 ? pixels[(y - 1) * stride + x - bpp] : 0;
        const v = (pixels[y * stride + x] - [0, a, b, (a + b) >> 1, paeth(a, b, c)][f]) & 0xff;
        candidate[x] = v;
        sum += v < 128 ? v : 256 - v;
      }
      if (sum < best) {
        best = sum;
        out[y * (stride + 1)] = f;
        candidate.copy(out, y * (stride + 1) + 1);
      }
    }
  }
  return out;
}

// { width, height, rgba } → smallest PNG buffer this encoder can make (lossless)
export function encodePng({ width, height, rgba }) {
  const count = width * height;
  const opaque = rgba.every((v, i) => i % 4 !== 3 || v === 255);
  const colours = new Map();
  for (let i = 0; i < count && colours.size <= 256; i++) {
    const key = Buffer.from(rgba.subarray(i * 4, i * 4 + 4)).readUInt32BE(0) >>> 0;
    if (!colours.has(key)) colours.set(key, colours.size);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  const parts = [SIGNATURE];
  let pixels;
  let bpp;
  if (colours.size <= 256) {
    ihdr[9] = 3;
    bpp = 1;
    pixels = new Uint8Array(count);
    for (let i = 0; i < count; i++)
      pixels[i] = colours.get(Buffer.from(rgba.subarray(i * 4, i * 4 + 4)).readUInt32BE(0) >>> 0);
    const plte = Buffer.alloc(colours.size * 3);
    const trns = Buffer.alloc(colours.size);
    for (const [key, index] of colours) {
      plte.writeUIntBE(key >>> 8, index * 3, 3);
      trns[index] = key & 0xff;
    }
    parts.push(chunk("IHDR", ihdr), chunk("PLTE", plte));
    if (!opaque) parts.push(chunk("tRNS", trns));
  } else {
    ihdr[9] = opaque ? 2 : 6;
    bpp = opaque ? 3 : 4;
    pixels = opaque ? rgba.filter((_, i) => i % 4 !== 3) : rgba;
    parts.push(chunk("IHDR", ihdr));
  }
  // Indexed rows compress best unfiltered (filters work on palette indices, not colours)
  const rows =
    bpp === 1
      ? Buffer.concat(
          Array.from({ length: height }, (_, y) => [
            Buffer.of(0),
            pixels.subarray(y * width, (y + 1) * width),
          ]).flat(),
        )
      : filterRows(pixels, width * bpp, height, bpp);
  parts.push(chunk("IDAT", deflateSync(rows, { level: 9, memLevel: 9 })), chunk("IEND", Buffer.alloc(0)));
  return Buffer.concat(parts);
}

// Box filter by an integer factor, alpha-weighted so transparent pixels do not darken edges. Rendering
// at 4× and averaging cancels the dithering browsers add to gradients, which PNG cannot compress.
export function downsample({ width, height, rgba }, factor) {
  if (width % factor || height % factor) throw new Error(`${width}×${height} not divisible by ${factor}`);
  const w = width / factor;
  const h = height / factor;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const sum = [0, 0, 0, 0];
      for (let j = y * factor; j < (y + 1) * factor; j++)
        for (let i = x * factor; i < (x + 1) * factor; i++) {
          const p = (j * width + i) * 4;
          const a = rgba[p + 3];
          for (let c = 0; c < 3; c++) sum[c] += rgba[p + c] * a;
          sum[3] += a;
        }
      const o = (y * w + x) * 4;
      if (sum[3]) for (let c = 0; c < 3; c++) out[o + c] = Math.round(sum[c] / sum[3]);
      out[o + 3] = Math.round(sum[3] / (factor * factor));
    }
  return { width: w, height: h, rgba: out };
}

const keyAt = (px, i) => ((px[i] << 24) | (px[i + 1] << 16) | (px[i + 2] << 8) | px[i + 3]) >>> 0;
// Colour distance counts less where both colours are nearly transparent; alpha errors count double
const distance = (a, b) =>
  ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) * ((a[3] + b[3]) / 510) +
  2 * (a[3] - b[3]) ** 2;

function boxStats(colours) {
  let weight = 0;
  const mean = [0, 0, 0, 0];
  for (const e of colours) {
    weight += e.count;
    for (let c = 0; c < 4; c++) mean[c] += e.value[c] * e.count;
  }
  for (let c = 0; c < 4; c++) mean[c] /= weight;
  let error = 0;
  const variance = [0, 0, 0, 0];
  for (const e of colours) {
    error += e.count * distance(e.value, mean);
    for (let c = 0; c < 4; c++) variance[c] += e.count * (e.value[c] - mean[c]) ** 2;
  }
  return { colours, mean, error, variance };
}

// Reduces to at most `max` colours without dithering (deterministic): split the box with the largest
// error at the mean of its widest channel, then refine with k-means. Indexed PNGs are ~4× smaller.
export function quantize({ width, height, rgba }, max = 256, rounds = 8) {
  const px = new Uint8Array(rgba);
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] === 0) px[i] = px[i + 1] = px[i + 2] = 0;
  const counts = new Map();
  for (let i = 0; i < px.length; i += 4) counts.set(keyAt(px, i), (counts.get(keyAt(px, i)) ?? 0) + 1);
  if (counts.size <= max) return { width, height, rgba: px };
  const colours = [...counts].map(([key, count]) => ({
    key,
    count,
    value: [key >>> 24, (key >>> 16) & 255, (key >>> 8) & 255, key & 255],
  }));
  const boxes = [boxStats(colours)];
  while (boxes.length < max) {
    let pick = -1;
    for (let i = 0; i < boxes.length; i++)
      if (boxes[i].colours.length > 1 && (pick < 0 || boxes[i].error > boxes[pick].error)) pick = i;
    if (pick < 0) break;
    const box = boxes[pick];
    const ch = box.variance.indexOf(Math.max(...box.variance));
    const sorted = box.colours.sort((a, b) => a.value[ch] - b.value[ch]);
    const at = sorted.findIndex((e) => e.value[ch] > box.mean[ch]);
    const cut = Math.max(1, Math.min(sorted.length - 1, at));
    boxes.splice(pick, 1, boxStats(sorted.slice(0, cut)), boxStats(sorted.slice(cut)));
  }
  let palette = boxes.map((b) => b.mean);
  const assigned = new Map();
  for (let round = 0; round < rounds; round++) {
    const sums = palette.map(() => [0, 0, 0, 0, 0]);
    for (const e of colours) {
      let best = 0;
      let bestDistance = Infinity;
      for (let i = 0; i < palette.length; i++) {
        const d = distance(e.value, palette[i]);
        if (d < bestDistance) [best, bestDistance] = [i, d];
      }
      assigned.set(e.key, best);
      for (let c = 0; c < 4; c++) sums[best][c] += e.value[c] * e.count;
      sums[best][4] += e.count;
    }
    palette = palette.map((p, i) => (sums[i][4] ? sums[i].slice(0, 4).map((v) => v / sums[i][4]) : p));
  }
  palette = palette.map((p) => p.map(Math.round));
  const out = new Uint8Array(px.length);
  for (let i = 0; i < px.length; i += 4) out.set(palette[assigned.get(keyAt(px, i))], i);
  return { width, height, rgba: out };
}
