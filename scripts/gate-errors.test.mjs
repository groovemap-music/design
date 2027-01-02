// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, realpathSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { GateError, runGate } from "./tooling.mjs";

const SCRIPTS = resolve(fileURLToPath(import.meta.url), "..");
// The test runner marks its child processes; a script run from a test must not inherit that marker.
const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
const scratch = mkdtempSync(join(realpathSync(tmpdir()), "gate-errors-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

// A throwaway git tree with its own copy of the scripts, so the gates run against the tree built here.
function tree(files) {
  const root = mkdtempSync(join(scratch, "tree-"));
  cpSync(SCRIPTS, join(root, "scripts"), { recursive: true });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(resolve(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  for (const args of [["init", "-q"], ["add", "-A"]]) spawnSync("git", args, { cwd: root });
  return root;
}

const node = (root, script, ...args) => spawnSync(process.execPath, [join(root, "scripts", script), ...args], { cwd: root, encoding: "utf8", env });

test("a tree with three broken links reports all three, once, without a stack", () => {
  const root = tree({
    "README.md": "# t\n\n[a](missing-a.md)\n\ntext [b](docs/missing-b.md)\n",
    "docs/note.md": "x\n\n\n[c](../missing-c.md#frag)\n",
  });
  const result = node(root, "validate.mjs", "--links");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /^error: 3 Markdown link problem\(s\):$/m);
  assert.match(result.stderr, /^README\.md:3: broken local link: missing-a\.md$/m);
  assert.match(result.stderr, /^README\.md:5: broken local link: docs\/missing-b\.md$/m);
  assert.match(result.stderr, /^docs\/note\.md:4: broken local link: \.\.\/missing-c\.md#frag$/m);
  assert.doesNotMatch(result.stderr, /\n\s+at /);
});

test("tag-review-merge on a missing file prints one error line and exits 1", () => {
  const result = spawnSync(process.execPath, [join(SCRIPTS, "mb-tag-review.mjs"), "merge", "--export", "/nonexistent.json"], { encoding: "utf8", env });
  assert.equal(result.status, 1);
  assert.equal(result.stderr.trim().split("\n").length, 1);
  assert.match(result.stderr.trim(), /^error: cannot read \/nonexistent\.json: ENOENT$/);
});

test("a missing folder is named, never reported as a missing git", () => {
  const missing = join(scratch, "no-such-folder");
  for (const script of ["brand-consumers.mjs", "vocabulary-consumers.mjs"]) {
    const result = spawnSync(process.execPath, [join(SCRIPTS, script), "--refresh", "--checkouts", missing], { encoding: "utf8", env });
    assert.equal(result.status, 1, script);
    assert.match(result.stderr.trim(), new RegExp(`^error: no checkout at ${missing}/[^/\\n]+$`), script);
  }
});

test("an output path in a missing folder is one error line that names it", () => {
  const missing = join(scratch, "no-such-folder", "out.json");
  const v1 = join(SCRIPTS, "..", "taxonomy/mb-tag-genre/v1");
  const drift = spawnSync(process.execPath, [join(SCRIPTS, "mb-tag-drift.mjs"), "--lookup", join(v1, "mb-tag-genre.json"), "--new-tree", join(v1, "discogs-genre-tree.json"), "--out", missing], { encoding: "utf8", env });
  assert.equal(drift.status, 2);
  assert.match(drift.stderr.trim(), new RegExp(`^error: cannot write ${missing}: ENOENT[^\\n]*$`));
  const review = spawnSync(process.execPath, [join(SCRIPTS, "mb-tag-review.mjs"), "build", "--data", missing], { encoding: "utf8", env });
  assert.equal(review.status, 1);
  assert.equal(review.stderr.trim(), `error: cannot write ${missing}: ENOENT`);
});

test("runGate reports a GateError as one line and exit code 1", () => {
  const written = [];
  const original = console.error;
  console.error = (line) => written.push(line);
  try {
    assert.equal(runGate(() => { throw new GateError("nope"); }), 1);
  } finally {
    console.error = original;
    process.exitCode = 0;
  }
  assert.deepEqual(written, ["error: nope"]);
});

test("an unexpected exception keeps its stack", () => {
  assert.throws(() => runGate(() => { throw new TypeError("bug"); }), TypeError);
  const root = tree({ "README.md": "# t\n" });
  // Inject a real bug: the links gate hits a TypeError instead of a GateError.
  const script = join(root, "scripts", "validate.mjs");
  const source = readFileSync(script, "utf8").replace("export function linkProblems(root = ROOT) {", "export function linkProblems(root = ROOT) {\n  null.boom;");
  writeFileSync(script, source);
  const result = node(root, "validate.mjs", "--links");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /TypeError/);
  assert.match(result.stderr, /\n\s+at /);
  assert.doesNotMatch(result.stderr, /^error: /m);
});
