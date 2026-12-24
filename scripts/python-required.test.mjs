// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { pythonProblem, requirePython } from "./python-required.mjs";

test("a missing python3 is an error naming the pinned toolchain, not a skip", () => {
  const empty = mkdtempSync(join(tmpdir(), "nopython-"));
  try {
    const env = { ...process.env, PATH: empty };
    assert.match(pythonProblem(env), /python3 is required .*mise install/);
    assert.throws(() => requirePython(env), /python3 is required/);
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
});

test("the pinned python3 is present", () => {
  requirePython();
});
