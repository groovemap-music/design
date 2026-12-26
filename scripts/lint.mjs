// SPDX-License-Identifier: MIT

import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { sourceFiles } from "./source-files.mjs";
import { GateError, runGate } from "./tooling.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Parse only, never execute or write bytecode: Python is read through `ast` from stdin-free argv.
const PYTHON_PARSE = "import ast, sys; ast.parse(open(sys.argv[1], 'rb').read(), sys.argv[1])";

// The syntax check for one source file, or null for a kind with none (the Justfile is checked by `just` itself).
export function lintCommand(path) {
  if (path.endsWith(".mjs") || path.endsWith(".js")) return [process.execPath, ["--check", path]];
  if (path.endsWith(".sh")) return ["bash", ["-n", path]];
  if (path.endsWith(".py")) return ["python3", ["-I", "-c", PYTHON_PARSE, path]];
  return null;
}

export function lintProblems(root = ROOT) {
  const problems = [];
  let checked = 0;
  for (const path of sourceFiles(root)) {
    const command = lintCommand(path);
    if (!command) continue;
    checked += 1;
    const result = spawnSync(command[0], command[1], { cwd: root, encoding: "utf8" });
    if (result.error || result.status !== 0) problems.push(`${path}: ${(result.error?.message ?? result.stderr).trim().split("\n").at(-1)}`);
  }
  return { checked, problems };
}

function run() {
  const { checked, problems } = lintProblems();
  if (problems.length > 0) throw new GateError(`${problems.length} source file(s) fail their syntax check:\n${problems.join("\n")}`);
  console.log(`Checked the syntax of ${checked} tracked source files.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) runGate(run);
