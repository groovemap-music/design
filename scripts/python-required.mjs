// SPDX-License-Identifier: MIT

import { spawnSync } from "node:child_process";

// The tag-lookup generator and the genre-tree generator are Python, and the tests that replay them are the
// proof the committed outputs are reproducible. A missing interpreter must fail those tests, never skip them.
export function pythonProblem(env = process.env) {
  const probe = spawnSync("python3", ["--version"], { env, encoding: "utf8" });
  if (probe.error || probe.status !== 0) {
    return "python3 is required to replay the generators and was not found on PATH. Install the pinned toolchain with `mise install` and run through `mise exec -- just check` (Python is pinned in .mise.toml).";
  }
  return null;
}

export function requirePython(env = process.env) {
  const problem = pythonProblem(env);
  if (problem) throw new Error(problem);
}
