// SPDX-License-Identifier: MIT

import { spawnSync } from "node:child_process";

import { buildHandoff } from "./publication-handoff.mjs";
import { GateError, ROOT as root, reportGateErrors } from "./tooling.mjs";

reportGateErrors();

function git(...arguments_) {
  const result = spawnSync("git", arguments_, { cwd: root, encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new GateError(`git ${arguments_.join(" ")} failed: ${result.stderr.trim()}`);
  return result.stdout.trim();
}

const status = git("status", "--porcelain", "--untracked-files=all");
if (status !== "") throw new GateError("publication readiness requires a clean reviewed commit");

process.stdout.write(`${JSON.stringify(buildHandoff(root, { commit: git("rev-parse", "HEAD") }), null, 2)}\n`);
