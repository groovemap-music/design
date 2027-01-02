// SPDX-License-Identifier: MIT

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";

import { GateError, ROOT as root, reportGateErrors, sha256 } from "./tooling.mjs";

reportGateErrors();
const outputRoot = join(root, "dist", "design");
const check = process.argv.includes("--check");
const checksumEntries = (await readFile(join(root, "brand", "assets.sha256"), "utf8")).trim().split("\n");
const sources = checksumEntries.map((entry) => {
  const [, expected, sourcePath] = entry.match(/^([a-f0-9]{64})  (brand\/assets\/[a-z0-9.-]+)$/) ?? [];
  if (!sourcePath) throw new GateError(`Invalid asset checksum entry: ${entry}`);
  return { sourcePath, packagePath: `brand/${basename(sourcePath)}`, expected };
});
for (const sourcePath of ["LICENSE", "NOTICE", "TRADEMARKS.md"]) {
  sources.push({ sourcePath, packagePath: sourcePath, expected: null });
}

const expectedFiles = new Map();
const manifestFiles = [];
for (const { sourcePath, packagePath, expected } of sources) {
  const content = await readFile(join(root, sourcePath));
  const actual = sha256(content);
  if (expected !== null && actual !== expected) throw new GateError(`Asset checksum differs: ${sourcePath}`);
  expectedFiles.set(packagePath, content);
  manifestFiles.push({ path: packagePath, sha256: actual, bytes: content.byteLength });
}
const manifest = Buffer.from(`${JSON.stringify({ schema_version: 1, license: "MIT", files: manifestFiles }, null, 2)}\n`);
expectedFiles.set("manifest.json", manifest);

async function listFiles(directory, base = directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(path, base));
    else if (entry.isFile()) files.push(relative(base, path));
  }
  return files.sort();
}

if (check) {
  const existingPaths = await listFiles(outputRoot).catch(() => []);
  const expectedPaths = [...expectedFiles.keys()].sort();
  if (JSON.stringify(existingPaths) !== JSON.stringify(expectedPaths)) {
    throw new GateError("Built design package contains missing or unexpected files. Run 'just build'.");
  }
  for (const [path, expected] of expectedFiles) {
    const actual = await readFile(join(outputRoot, path));
    if (!actual.equals(expected)) throw new GateError(`Built design package differs: ${path}`);
  }
  // The brand guide tells readers to copy brand/assets/ without building, so it must be the package's brand/ folder.
  const assetsRoot = join(root, "brand", "assets");
  const committed = (await listFiles(assetsRoot)).filter((path) => basename(path) !== ".DS_Store");
  const packaged = await listFiles(join(outputRoot, "brand"));
  const unmatched = [...committed.filter((path) => !packaged.includes(path)), ...packaged.filter((path) => !committed.includes(path))];
  if (unmatched.length > 0) throw new GateError(`brand/assets/ and the package's brand/ hold different files: ${unmatched.join(", ")}`);
  for (const path of packaged) {
    const [source, copy] = await Promise.all([readFile(join(assetsRoot, path)), readFile(join(outputRoot, "brand", path))]);
    if (!source.equals(copy)) throw new GateError(`brand/assets/${path} differs from the package's copy`);
  }
  console.log(`Verified that brand/assets/ and the package's brand/ hold the same ${packaged.length} files, byte for byte.`);
  console.log(`Verified a deterministic package containing ${manifestFiles.length} licensed files.`);
} else {
  await rm(outputRoot, { recursive: true, force: true });
  for (const [path, content] of expectedFiles) {
    const outputPath = join(outputRoot, path);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, content);
  }
  console.log(`Built a deterministic package containing ${manifestFiles.length} licensed files.`);
}
