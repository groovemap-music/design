// SPDX-License-Identifier: MIT

// The brand guide must let a newcomer use the brand from the README alone: every asset named,
// sized, and placed; PNG and ICO copies for surfaces that do not take SVG; every token group
// documented; and logo-use rules the assets keep. The last test follows the guide's "Use the
// brand" section from a scratch clone.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import test from "node:test";
import { crc32 } from "node:zlib";
import { fileURLToPath } from "node:url";

import { RASTERS, decodePng, pngSize, rasterPixels, requireRasterizer, samePixels, unpackIco } from "../brand/raster.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const guide = readFileSync(join(root, "brand/README.md"), "utf8");
const tokens = JSON.parse(readFileSync(join(root, "brand/tokens.json"), "utf8"));
const assetsDir = join(root, "brand/assets");
const manifestNames = readFileSync(join(root, "brand/assets.sha256"), "utf8").trim().split("\n")
  .map((line) => line.match(/^[a-f0-9]{64}  brand\/assets\/(.+)$/)[1]);

const section = (markdown, heading) => markdown.split(new RegExp(`^${heading}$`, "m"))[1]?.split(/^## /m)[0] ?? "";
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const svgSize = (svg) => {
  const [, width, height] = svg.match(/^<svg [^>]*width="(\d+)" height="(\d+)"/);
  return [Number(width), Number(height)];
};

// The size a reader should see in the guide's tables, read from the file itself.
function actualSize(name) {
  const bytes = readFileSync(join(assetsDir, name));
  if (name.endsWith(".svg")) return svgSize(bytes.toString("utf8")).join(" × ");
  if (name.endsWith(".png")) {
    const { width, height } = pngSize(bytes);
    return `${width} × ${height}`;
  }
  if (name.endsWith(".ico")) {
    const sides = unpackIco(bytes).map(({ width, height }) => {
      assert.equal(width, height, `${name} holds a non-square image`);
      return width;
    });
    return `${sides.slice(0, -1).join(", ")}, and ${sides.at(-1)} square`;
  }
  return "—";
}

test("the guide's asset tables list every reviewed output once, with its real size", () => {
  const rows = [...section(guide, "## Assets").matchAll(/^\| \[`([^`]+)`\]\(assets\/([^)]+)\) \| ([^|]+) \|/gm)];
  const listed = rows.map(([, name, target]) => {
    assert.equal(target, name, `the row for ${name} links ${target}`);
    return name;
  });
  assert.deepEqual([...listed].sort(), [...manifestNames].sort(), "every file in assets.sha256 needs exactly one row");
  assert.equal(new Set(listed).size, listed.length, "a file is listed twice");
  for (const [, name, , size] of rows) assert.equal(size.trim(), actualSize(name), `size of ${name}`);
  const vectors = section(guide, "## Assets").split(/^### /m)[0];
  assert.equal([...vectors.matchAll(/^\| \[`/gm)].length, 12, "the main table lists the twelve rendered source outputs");
});

test("the guide shows the brand before it describes it", () => {
  const preview = guide.split(/^## /m)[0];
  for (const image of ["assets/banner-dark.svg", "assets/banner-light.svg"]) {
    assert.match(preview, new RegExp(`!\\[[^\\]]+\\]\\(${image.replace(".", "\\.")}\\)`), `preview shows ${image}`);
  }
});

test("every raster output is reviewed, decodes to its declared sizes, and shows the brand", () => {
  for (const { name, source, sizes } of RASTERS) {
    assert.ok(manifestNames.includes(name), `${name} is in assets.sha256`);
    assert.ok(manifestNames.includes(source), `${name} is rendered from the reviewed ${source}`);
    const images = rasterPixels(name, readFileSync(join(assetsDir, name)));
    assert.deepEqual(images.map(({ width, height }) => [width, height]), sizes, `${name} sizes`);
    const [sourceWidth, sourceHeight] = svgSize(readFileSync(join(assetsDir, source), "utf8"));
    for (const [width, height] of sizes) assert.equal(width * sourceHeight, height * sourceWidth, `${name} keeps ${source}'s aspect ratio`);
  }
  const pixel = ({ width, rgba }, x, y) => [...rgba.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)];
  const hex = (value) => [...value.slice(1).match(/../g).map((byte) => parseInt(byte, 16)), 255];
  // The brass label fills most of the label disc around the pin (the og card draws the mark at
  // translate(70 145) scale(3.4), so the label's centre is (240, 315) and its radius 95).
  const [og] = rasterPixels("og-image.png", readFileSync(join(assetsDir, "og-image.png")));
  const counts = new Map();
  for (let y = 315 - 80; y <= 315 + 80; y += 1) {
    for (let x = 240 - 80; x <= 240 + 80; x += 1) {
      if ((x - 240) ** 2 + (y - 315) ** 2 > 80 ** 2) continue;
      const key = pixel(og, x, y).join(",");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  const [mostCommon] = [...counts].sort((left, right) => right[1] - left[1])[0];
  assert.equal(mostCommon, hex(tokens.color.brass).join(","), "the label is brass");
  assert.deepEqual(pixel(og, 1199, 0), hex(tokens.color.void), "the card's far corner is void");
  // Rounded icons have transparent corners; the full-bleed touch icon has none.
  const [avatar] = rasterPixels("avatar.png", readFileSync(join(assetsDir, "avatar.png")));
  assert.equal(pixel(avatar, 0, 0)[3], 0, "avatar corners are transparent");
  assert.deepEqual(pixel(avatar, 256, 4), hex(tokens.color.void), "avatar background is void");
  const [touch] = rasterPixels("apple-touch-icon.png", readFileSync(join(assetsDir, "apple-touch-icon.png")));
  assert.deepEqual(pixel(touch, 0, 0), hex(tokens.color.void), "the touch icon is full-bleed");
});

test("raster comparison fails closed on anything but pixels", () => {
  const png = readFileSync(join(assetsDir, "app-icon-192.png"));
  assert.ok(samePixels("app-icon-192.png", png, Buffer.from(png)));
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const afterIhdr = 8 + 25;
  const withText = Buffer.concat([png.subarray(0, afterIhdr), chunk("tEXt", Buffer.from("Comment\0extra")), png.subarray(afterIhdr)]);
  assert.throws(() => decodePng(withText), /only IHDR, IDAT, and IEND/);
  assert.throws(() => decodePng(Buffer.concat([png, Buffer.from("x")])), /truncated|after IEND/);
  const badCrc = Buffer.from(png);
  badCrc[40] ^= 1;
  assert.throws(() => decodePng(badCrc), /bad CRC/);
  const ico = readFileSync(join(assetsDir, "favicon.ico"));
  assert.throws(() => unpackIco(Buffer.concat([ico, Buffer.from("x")])), /after its last image/);
  const lying = Buffer.from(ico);
  lying.writeUInt8(20, 6);
  assert.throws(() => unpackIco(lying), /declares 20x16/);
});

test("rasters come only from the pinned resvg, and never from live text", () => {
  const scratch = mkdtempSync(join(tmpdir(), "brand-resvg-"));
  const savedPath = process.env.PATH;
  try {
    writeFileSync(join(scratch, "resvg"), "#!/bin/sh\necho 0.1.0\n");
    chmodSync(join(scratch, "resvg"), 0o755);
    process.env.PATH = [scratch, savedPath].join(delimiter);
    assert.throws(() => requireRasterizer(root), /resvg 0\.1\.0 is on PATH, but \.mise\.toml pins 0\.51\.0/);
    process.env.PATH = scratch;
    rmSync(join(scratch, "resvg"));
    assert.throws(() => requireRasterizer(root), /resvg 0\.51\.0 is not on PATH/);
  } finally {
    process.env.PATH = savedPath;
    rmSync(scratch, { recursive: true, force: true });
  }
  const render = requireRasterizer(root);
  assert.throws(() => render('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><text>g</text></svg>', 8, 8), /outlines/);
});

test("the guide documents every token group, and every accent shade with its value", () => {
  const tokenSection = section(guide, "## Tokens");
  for (const group of Object.keys(tokens)) assert.match(tokenSection, new RegExp(`^- [^\n]*\`${group}\``, "m"), `token group ${group}`);
  const css = readFileSync(join(assetsDir, "tokens.css"), "utf8");
  for (const [name, shades] of Object.entries(tokens.accent)) {
    for (const [shade, value] of Object.entries(shades)) {
      const property = `--groovemap-accent-${kebab(name)}-${shade}`;
      assert.match(tokenSection, new RegExp(`^\\| \`accent\\.${name}\\.${shade}\` \\| \`${property}\` \\| \`${value}\` \\|`, "m"), `accent.${name}.${shade}`);
      assert.ok(css.includes(`${property}: ${value};`), `tokens.css defines ${property}`);
    }
  }
});

// The mark is drawn in a 100-unit box: the record is a circle of radius 46 at (50, 50).
const CLEAR_SPACE = 1 / 6;
function markGeometry(svg) {
  const [, , , width, height] = svg.match(/viewBox="(\S+) (\S+) (\S+) (\S+)"/).map(Number);
  let [x, y, scale] = [0, 0, 1];
  for (const [, tx, ty, s] of svg.split('<circle cx="50" cy="50" r="46"')[0].matchAll(/<g transform="translate\((\S+) (\S+)\) scale\((\S+)\)">/g)) {
    [x, y, scale] = [x + Number(tx) * scale, y + Number(ty) * scale, scale * Number(s)];
  }
  return { width, height, cx: x + 50 * scale, cy: y + 50 * scale, radius: 46 * scale };
}

test("every asset keeps the clear space and minimum size the guide states", () => {
  const rules = section(guide, "## Logo use");
  assert.match(rules, /\*\*Clear space\.\*\* Keep at least one sixth of the record's diameter clear on every side/);
  assert.match(rules, /\*\*Minimum size\.\*\* Show the full mark at 64 px or larger\. Below 64 px, use `favicon\.svg` or `favicon\.ico`/);
  for (const name of manifestNames.filter((file) => file.endsWith(".svg"))) {
    const svg = readFileSync(join(assetsDir, name), "utf8");
    const { width, height, cx, cy, radius } = markGeometry(svg);
    const clear = CLEAR_SPACE * 2 * radius;
    const edge = Math.min(cx - radius, cy - radius, width - cx - radius, height - cy - radius);
    assert.ok(edge >= clear, `${name}: ${edge.toFixed(1)} from the edge, needs ${clear.toFixed(1)}`);
    const wordmark = svg.match(/<path transform="translate\((\S+) \S+\)" fill="[^"]+" d="([^"]+)"/);
    if (wordmark) {
      const xs = wordmark[2].match(/-?\d*\.?\d+/g).map(Number).filter((_, index) => index % 2 === 0);
      const gap = Number(wordmark[1]) + Math.min(...xs) - (cx + radius);
      assert.ok(gap >= clear, `${name}: wordmark ${gap.toFixed(1)} from the record, needs ${clear.toFixed(1)}`);
    }
    const small = !svg.includes('stroke-width=".7"');
    assert.equal(small, name === "favicon.svg", `${name} ${small ? "draws" : "does not draw"} the small mark`);
  }
  for (const { source, sizes } of RASTERS.filter(({ source }) => source !== "favicon.svg")) {
    for (const [width, height] of sizes) assert.ok(Math.min(width, height) >= 64, `${source} rendered at ${width}x${height} is below the full mark's minimum`);
  }
  const ico = RASTERS.find(({ name }) => name === "favicon.ico");
  assert.ok(ico.sizes.every(([side]) => side >= 16), "no favicon below 16 px");
});

// The guide's "Use the brand" section, run as a newcomer would: from a scratch clone, with
// only system tools on PATH, then wired into a page as the guide's HTML and CSS say.
function usage() {
  const text = section(guide, "## Use the brand");
  const block = (language) => text.match(new RegExp("```" + language + "\\n([\\s\\S]*?)```"))?.[1] ?? "";
  return { sh: block("sh").split("\n").map((line) => line.trim()).filter(Boolean), html: block("html"), css: block("css") };
}

test("the guide's usage path works from a scratch clone", () => {
  const { sh, html, css } = usage();
  assert.equal(sh[0], "git clone https://github.com/groovemap-music/design.git");
  const scratch = mkdtempSync(join(tmpdir(), "brand-use-"));
  try {
    const clone = join(scratch, "design");
    const site = join(scratch, "site");
    mkdirSync(site);
    execFileSync("git", ["clone", "--quiet", "--no-hardlinks", root, clone]);
    const env = { HOME: process.env.HOME, PATH: ["/usr/bin", "/bin"].join(delimiter), SITE_ROOT: site };
    for (const command of sh.slice(1)) {
      assert.doesNotMatch(command, /\b(?:mise|just|node)\b/, "using the brand needs no toolchain");
      const result = spawnSync("sh", ["-c", command], { cwd: scratch, env, encoding: "utf8" });
      assert.equal(result.status, 0, `${command} failed (rc ${result.status}): ${result.stderr}`);
    }

    const served = (url) => {
      const path = new URL(url, "https://example.org").pathname;
      assert.ok(path.startsWith("/brand/"), `${url} is served under /brand/`);
      const file = join(site, path);
      assert.ok(existsSync(file), `${url} is not in the copied files`);
      return file;
    };
    const tags = [...html.matchAll(/<(link|meta) ([^>]+)>/g)].map(([, tag, attributes]) => ({
      tag, ...Object.fromEntries([...attributes.matchAll(/([a-z:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
    }));
    const link = (rel, type) => tags.find((item) => item.rel === rel && (!type || item.type === type));
    const meta = (key) => tags.find((item) => item.property === key || item.name === key)?.content;

    for (const item of tags.filter(({ href }) => href)) served(item.href);
    const ico = unpackIco(readFileSync(served(link("icon").href)));
    assert.equal(link("icon").sizes, ico.map(({ width, height }) => `${width}x${height}`).join(" "));
    assert.match(readFileSync(served(link("icon", "image/svg+xml").href), "utf8"), /^<svg /);
    const touch = pngSize(readFileSync(served(link("apple-touch-icon").href)));
    assert.equal(link("apple-touch-icon").sizes, `${touch.width}x${touch.height}`);
    const og = pngSize(readFileSync(served(meta("og:image"))));
    assert.deepEqual([meta("og:image:width"), meta("og:image:height")], [String(og.width), String(og.height)]);
    assert.ok(/^https:\/\//.test(meta("og:image")), "link previews need an absolute og:image URL");

    const webmanifest = JSON.parse(readFileSync(served(link("manifest").href), "utf8"));
    assert.equal(meta("theme-color"), webmanifest.theme_color);
    for (const icon of webmanifest.icons) {
      const bytes = readFileSync(served(icon.src));
      const png = icon.type === "image/png";
      if (!png) assert.equal(icon.type, "image/svg+xml", `${icon.src} type`);
      const { width, height } = png ? pngSize(bytes) : { width: svgSize(bytes.toString("utf8"))[0], height: svgSize(bytes.toString("utf8"))[1] };
      assert.equal(icon.sizes, `${width}x${height}`, `${icon.src} sizes`);
      // A maskable icon must be opaque to its edges; these have transparent corners, so the default "any" is right.
      if (png) assert.equal(rasterPixels(icon.src.split("/").at(-1), bytes)[0].rgba[3], 0, `${icon.src} has transparent corners`);
      assert.equal(icon.purpose ?? "any", "any", `${icon.src} purpose`);
    }
    for (const size of ["192x192", "512x512"]) {
      assert.ok(webmanifest.icons.some(({ sizes, type }) => sizes === size && type === "image/png"), `the manifest lists a ${size} PNG icon`);
    }

    const stylesheet = readFileSync(served(link("stylesheet").href), "utf8");
    const properties = [...css.matchAll(/var\((--[a-z0-9-]+)\)/g)].map(([, property]) => property);
    assert.ok(properties.length > 0);
    for (const property of properties) assert.ok(stylesheet.includes(`${property}:`), `tokens.css lacks ${property}`);
    for (const property of ["--groovemap-accent-brass-700", "--groovemap-accent-oxblood-tint"]) assert.ok(properties.includes(property), `the example uses ${property}`);

    assert.deepEqual(readdirSync(join(site, "brand")).sort(), [...manifestNames].sort(), "the copy holds every reviewed output and nothing else");
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("the gate fails when brand/assets/ is not exactly the built package's brand/ folder", () => {
  const scratch = mkdtempSync(join(tmpdir(), "brand-package-"));
  try {
    for (const path of ["scripts", "brand", "LICENSE", "NOTICE", "TRADEMARKS.md"]) cpSync(join(root, path), join(scratch, path), { recursive: true });
    const build = (...args) => spawnSync(process.execPath, [join(scratch, "scripts/build.mjs"), ...args], { encoding: "utf8" });
    assert.equal(build().status, 0);
    const same = build("--check");
    assert.equal(same.status, 0, same.stderr);
    assert.match(same.stdout, new RegExp(`hold the same ${manifestNames.length} files, byte for byte`));
    writeFileSync(join(scratch, "brand/assets/extra.svg"), "<svg/>");
    const extra = build("--check");
    assert.equal(extra.status, 1);
    assert.match(extra.stderr, /^error: brand\/assets\/ and the package's brand\/ hold different files: extra\.svg$/m);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("the front page opens with the banner, in the reader's theme", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const picture = readme.match(/^<picture>\n([\s\S]*?)\n<\/picture>\n/)?.[1] ?? "";
  const dark = picture.match(/<source media="\(prefers-color-scheme: dark\)" srcset="([^"]+)">/)?.[1];
  const [, alt, light] = picture.match(/<img alt="([^"]+)" src="([^"]+)">/) ?? [];
  assert.deepEqual([dark, light], ["brand/assets/banner-dark.svg", "brand/assets/banner-light.svg"]);
  for (const path of [dark, light]) assert.ok(existsSync(join(root, path)), `${path} exists`);
  assert.equal(alt, `${tokens.brand.displayName}: ${tokens.brand.tagline}`);
});
