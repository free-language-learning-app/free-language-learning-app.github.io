// Tests for scripts/lib/png.mjs (icon build, ARCHITECTURE §13, §15).
import assert from "node:assert/strict";
import { test } from "node:test";
import { decodePng, downsample, encodePng, pngInfo, quantize } from "../../scripts/lib/png.mjs";

// w×h image from a function (x, y) → [r, g, b, a]
function image(w, h, fn) {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rgba.set(fn(x, y), (y * w + x) * 4);
  return { width: w, height: h, rgba };
}
const gradient = image(32, 20, (x, y) => [x * 8, y * 12, (x * y) % 256, 255]);
const translucent = image(20, 20, (x, y) => [x * 12, y * 12, 7, (x * 13 + y) % 256]);
const fewColours = image(16, 16, (x, y) => ((x + y) % 2 ? [255, 255, 255, 255] : [15, 118, 110, 128]));

test("encodePng → decodePng is lossless for RGB, RGBA and indexed", () => {
  for (const [img, colorType] of [
    [gradient, 2],
    [translucent, 6],
    [fewColours, 3],
  ]) {
    const png = encodePng(img);
    assert.deepEqual(pngInfo(png), { width: img.width, height: img.height, bitDepth: 8, colorType });
    assert.deepEqual(decodePng(png).rgba, img.rgba);
  }
});

test("decodePng rejects other files", () => {
  assert.throws(() => decodePng(Buffer.from("<svg/>")), /not a PNG/);
});

test("downsample averages weighted by alpha", () => {
  const img = image(2, 2, (x) => (x ? [200, 100, 0, 255] : [0, 0, 255, 0]));
  assert.deepEqual([...downsample(img, 2).rgba], [200, 100, 0, 128]);
  assert.throws(() => downsample(img, 3), /not divisible/);
});

test("quantize keeps small images as they are and caps the palette", () => {
  assert.deepEqual(quantize(fewColours, 4).rgba, fewColours.rgba);
  const reduced = quantize(gradient, 16);
  const colours = new Set();
  for (let i = 0; i < reduced.rgba.length; i += 4) colours.add(reduced.rgba.slice(i, i + 4).join());
  assert.ok(colours.size <= 16);
  assert.equal(pngInfo(encodePng(reduced)).colorType, 3);
});
