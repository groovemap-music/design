// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { findControlBytes, trackedTextPaths, validateControlBytes } from "./control-bytes.mjs";
import { ROOT } from "./tooling.mjs";

test("tab, LF and CR are allowed; NUL and other C0 bytes and DEL are not", () => {
  assert.deepEqual(findControlBytes(Buffer.from("a\tb\r\nc\n")), []);
  assert.deepEqual(findControlBytes(Buffer.from("ab\ncd\x00")), [{ offset: 5, line: 2, column: 3, byte: "0x00" }]);
  assert.equal(findControlBytes(Buffer.from("\x1b[0m\x08"))[1].byte, "0x08");
});

test("an escaped separator is not a control byte", () => {
  assert.deepEqual(findControlBytes(Buffer.from('const S = "\\u0000";')), []);
});

test("the tracked tree holds no control byte in its text files", () => {
  assert.deepEqual(validateControlBytes(ROOT), []);
});

test("a tracked text file with a raw NUL fails; a file marked binary is skipped", () => {
  const dir = mkdtempSync(join(tmpdir(), "control-bytes-"));
  try {
    const git = (...args) => assert.equal(spawnSync("git", args, { cwd: dir }).status, 0);
    git("init", "-q");
    writeFileSync(join(dir, ".gitattributes"), "*.bin binary\n");
    writeFileSync(join(dir, "bad.mjs"), 'const s = "\x00";\n');
    writeFileSync(join(dir, "ok.bin"), Buffer.from([0, 1, 2]));
    writeFileSync(join(dir, "icon.png"), Buffer.from([0, 1, 2]));
    git("add", ".");
    assert.deepEqual(trackedTextPaths(dir).sort(), [".gitattributes", "bad.mjs"]);
    const errors = validateControlBytes(dir);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /^bad\.mjs holds a raw control byte: 0x00 at line 1, column 12/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
