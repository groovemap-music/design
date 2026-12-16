// SPDX-License-Identifier: MIT

// PNG and ICO outputs, rendered from the brand's SVG outputs by the resvg that .mise.toml pins
// (mise.lock records its checksum). This module only drives resvg and packs its PNGs into an
// ICO; it draws nothing itself.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { crc32, inflateSync } from "node:zlib";

// Each raster output, the SVG output it is rendered from, and its pixel size(s). An ICO holds
// one PNG per size.
export const RASTERS = [
  { name: "og-image.png", source: "og-image.svg", sizes: [[1200, 630]] },
  { name: "social-banner.png", source: "social-banner.svg", sizes: [[1500, 375]] },
  { name: "avatar.png", source: "avatar.svg", sizes: [[512, 512]] },
  { name: "app-icon-192.png", source: "app-icon-192.svg", sizes: [[192, 192]] },
  { name: "app-icon-512.png", source: "app-icon-512.svg", sizes: [[512, 512]] },
  { name: "apple-touch-icon.png", source: "icon-dark.svg", sizes: [[180, 180]] },
  { name: "favicon.ico", source: "favicon.svg", sizes: [[16, 16], [32, 32], [48, 48]] },
];

const RESVG_PIN = /^"aqua:linebender\/resvg" = "([0-9.]+)"$/m;

export function pinnedResvgVersion(root) {
  const version = readFileSync(join(root, ".mise.toml"), "utf8").match(RESVG_PIN)?.[1];
  if (!version) throw new Error(".mise.toml must pin \"aqua:linebender/resvg\" to an exact version");
  return version;
}

// Returns (svg, width, height) => PNG bytes, after proving that the resvg on PATH is the pinned
// one. Run through `mise exec --` (as every just recipe does) so that PATH holds it.
export function requireRasterizer(root) {
  const pinned = pinnedResvgVersion(root);
  const probe = spawnSync("resvg", ["--version"], { encoding: "utf8" });
  if (probe.error) throw new Error(`resvg ${pinned} is not on PATH. Run 'mise install', then 'mise exec -- just brand-render'.`);
  const found = probe.stdout.trim();
  if (found !== pinned) throw new Error(`resvg ${found} is on PATH, but .mise.toml pins ${pinned}. Run 'mise install' and use 'mise exec --'.`);
  return (svg, width, height) => {
    if (/<text[\s>]/.test(svg)) throw new Error("brand SVGs must draw text as outlines; live <text> would render with each host's fonts");
    // System fonts are skipped: every brand SVG draws its text as outlines, so no font may
    // change a pixel.
    const args = ["--skip-system-fonts", "--quiet", "--resources-dir", root, "-w", String(width), "-h", String(height), "-", "-c"];
    const result = spawnSync("resvg", args, { input: svg, maxBuffer: 64 * 1024 * 1024 });
    if (result.status !== 0) throw new Error(`resvg failed (rc ${result.status}): ${result.stderr}`);
    const size = pngSize(result.stdout);
    if (size.width !== width || size.height !== height) throw new Error(`resvg rendered ${size.width}x${size.height}, expected ${width}x${height}`);
    return result.stdout;
  };
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function pngSize(bytes) {
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE) || bytes.toString("latin1", 12, 16) !== "IHDR") {
    throw new Error("not a PNG");
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// Decodes a non-interlaced 8-bit PNG (what resvg writes) to RGBA pixels, so that two PNGs can be
// compared by what they show rather than by how they were compressed. It fails closed: a PNG may
// hold only IHDR, then IDAT, then IEND, each with a valid CRC, and nothing after IEND, so no
// bytes can ride along with pixels that match.
const CHANNELS = { 0: 1, 2: 3, 4: 2, 6: 4 };
export function decodePng(bytes) {
  const { width, height } = pngSize(bytes);
  const types = [];
  const data = [];
  let offset = 8;
  while (offset < bytes.length) {
    if (offset + 12 > bytes.length) throw new Error("PNG chunk is truncated");
    const length = bytes.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > bytes.length) throw new Error("PNG chunk is truncated");
    const type = bytes.toString("latin1", offset + 4, offset + 8);
    if (crc32(bytes.subarray(offset + 4, offset + 8 + length)) !== bytes.readUInt32BE(offset + 8 + length)) throw new Error(`PNG ${type} chunk has a bad CRC`);
    types.push(type);
    if (type === "IDAT") data.push(bytes.subarray(offset + 8, offset + 8 + length));
    offset = end;
    if (type === "IEND") break;
  }
  if (offset !== bytes.length) throw new Error("PNG has bytes after IEND");
  if (!/^IHDR(?:,IDAT)+,IEND$/.test(types.join(","))) throw new Error(`PNG may hold only IHDR, IDAT, and IEND chunks; found ${types.join(", ")}`);
  const depth = bytes[24];
  const colorType = bytes[25];
  const channels = CHANNELS[colorType];
  if (bytes.readUInt32BE(8) !== 13 || depth !== 8 || !channels || bytes[26] !== 0 || bytes[27] !== 0 || bytes[28] !== 0) {
    throw new Error(`unsupported PNG: bit depth ${depth}, color type ${colorType}, interlace ${bytes[28]}`);
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  if (raw.length !== height * (stride + 1)) throw new Error("PNG image data has the wrong length");
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? pixels[y * stride + x - channels] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const upLeft = y > 0 && x >= channels ? pixels[(y - 1) * stride + x - channels] : 0;
      let predictor;
      if (filter === 0) predictor = 0;
      else if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = (left + up) >> 1;
      else if (filter === 4) {
        const estimate = left + up - upLeft;
        const [a, b, c] = [Math.abs(estimate - left), Math.abs(estimate - up), Math.abs(estimate - upLeft)];
        predictor = a <= b && a <= c ? left : b <= c ? up : upLeft;
      } else throw new Error(`unknown PNG filter ${filter}`);
      pixels[y * stride + x] = (row[x] + predictor) & 0xff;
    }
  }
  const rgba = Buffer.alloc(width * height * 4);
  for (let index = 0; index < width * height; index += 1) {
    const source = pixels.subarray(index * channels, (index + 1) * channels);
    const [r, g, b, a] = channels >= 3 ? [source[0], source[1], source[2], channels === 4 ? source[3] : 255] : [source[0], source[0], source[0], channels === 2 ? source[1] : 255];
    rgba.set([r, g, b, a], index * 4);
  }
  return { width, height, rgba };
}

// The decoded pixels of a PNG, or of every image in an ICO, in order.
export function rasterPixels(name, bytes) {
  const pngs = name.endsWith(".ico") ? unpackIco(bytes).map(({ png }) => png) : [bytes];
  return pngs.map(decodePng);
}

// True when two raster files show exactly the same pixels at the same sizes.
export function samePixels(name, left, right) {
  const [a, b] = [rasterPixels(name, left), rasterPixels(name, right)];
  return a.length === b.length && a.every((image, index) => (
    image.width === b[index].width && image.height === b[index].height && image.rgba.equals(b[index].rgba)
  ));
}

// An ICO whose images are PNGs (supported by every browser and by Windows since Vista).
export function packIco(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach((png, index) => {
    const { width, height } = pngSize(png);
    if (width > 256 || height > 256) throw new Error(`ICO images are at most 256 px; got ${width}x${height}`);
    const entry = 6 + 16 * index;
    header.writeUInt8(width % 256, entry);
    header.writeUInt8(height % 256, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...pngs]);
}

// The PNG images of an ICO. It fails closed: the directory must be followed by its images,
// back to back, to the end of the file, and each entry's size must be its PNG's size.
export function unpackIco(bytes) {
  if (bytes.length < 6 || bytes.readUInt16LE(0) !== 0 || bytes.readUInt16LE(2) !== 1) throw new Error("not an ICO");
  const count = bytes.readUInt16LE(4);
  let expected = 6 + 16 * count;
  if (count === 0 || expected > bytes.length) throw new Error("ICO directory is empty or truncated");
  const images = [];
  for (let index = 0; index < count; index += 1) {
    const entry = 6 + 16 * index;
    const length = bytes.readUInt32LE(entry + 8);
    const offset = bytes.readUInt32LE(entry + 12);
    if (offset !== expected || offset + length > bytes.length) throw new Error(`ICO image ${index} is not where the directory says`);
    const png = bytes.subarray(offset, offset + length);
    const width = bytes.readUInt8(entry) || 256;
    const height = bytes.readUInt8(entry + 1) || 256;
    const size = pngSize(png);
    if (size.width !== width || size.height !== height) throw new Error(`ICO entry ${index} declares ${width}x${height}, but its PNG is ${size.width}x${size.height}`);
    if (bytes.readUInt8(entry + 2) !== 0 || bytes.readUInt8(entry + 3) !== 0 || bytes.readUInt16LE(entry + 4) !== 1 || bytes.readUInt16LE(entry + 6) !== 32) {
      throw new Error(`ICO entry ${index} must declare 1 plane, 32 bits, and no palette`);
    }
    images.push({ width, height, png });
    expected = offset + length;
  }
  if (expected !== bytes.length) throw new Error("ICO has bytes after its last image");
  return images;
}
