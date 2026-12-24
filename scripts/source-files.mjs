// SPDX-License-Identifier: MIT

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

// Which tracked files are this repository's own executable source. The licence check and the lint recipe
// both read this one list, built from `git ls-files`, so a new script is covered the day it is tracked
// and no hand-kept list can drift from the tree.
export const SOURCE_EXTENSIONS = [".mjs", ".js", ".py", ".sh"];
export const SOURCE_NAMES = ["Justfile"];

// The only files a source pattern matches but the repository's own checks must not cover. Each entry says why.
export const SOURCE_EXCLUSIONS = [
  {
    prefix: "docs/spikes/",
    reason: "frozen evidence from closed spikes, each with its own dependency files and Python or Node environment; they are not repository tooling and must not pull those dependencies into lint",
  },
];

export const LICENSE_MARKER = "SPDX-License-Identifier: MIT";
// The marker sits in a leading comment: line 1, or line 2 under a shebang.
export const LICENSE_HEADER_LINES = 3;

// Tracked paths relative to `root`, with `/` separators, in git's order.
export function trackedPaths(root) {
  const result = spawnSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`git ls-files failed: ${result.stderr.trim()}`);
  return result.stdout.split("\0").filter(Boolean);
}

export function isExcluded(path) {
  return SOURCE_EXCLUSIONS.some((rule) => path.startsWith(rule.prefix));
}

export function isSourceFile(path) {
  if (isExcluded(path)) return false;
  return SOURCE_NAMES.includes(path) || SOURCE_EXTENSIONS.some((extension) => path.endsWith(extension));
}

export function sourceFiles(root) {
  return trackedPaths(root).filter(isSourceFile);
}

export function hasLicenseHeader(text) {
  return text.split("\n", LICENSE_HEADER_LINES).some((line) => line.includes(LICENSE_MARKER));
}

// Source files with no MIT identifier in their leading comment.
export function missingLicenseHeaders(root) {
  return sourceFiles(root).filter((path) => !hasLicenseHeader(readFileSync(resolve(root, path), "utf8")));
}

// Groups of tracked files that must exist, matched by pattern so a new member needs no list edit.
// `sequence` also requires the numbered files to run 0001, 0002, ... with no gap, so a deleted decision fails.
export const REQUIRED_GROUPS = [
  { name: "architecture decisions", pattern: /^docs\/adr\/(\d{4})-[a-z0-9-]+\.md$/, sequence: true },
  { name: "dated audits", pattern: /^docs\/audits\/[a-z0-9-]+-\d{4}-\d{2}-\d{2}\.md$/ },
  { name: "event-fit fixtures", pattern: /^taxonomy\/events\/v1\/fixtures\/event-fit-[a-z0-9-]+\.json$/ },
  { name: "event fixtures", pattern: /^taxonomy\/events\/v1\/fixtures\/event-[a-z0-9-]+\.json$/ },
  { name: "repository scripts", pattern: /^scripts\/[a-z0-9-]+\.(mjs|py|sh)$/ },
];

// One problem per group that is empty or has a numbering gap.
export function requiredGroupProblems(paths) {
  const problems = [];
  for (const group of REQUIRED_GROUPS) {
    const matches = paths.filter((path) => group.pattern.test(path));
    if (matches.length === 0) {
      problems.push(`no tracked ${group.name}`);
      continue;
    }
    if (!group.sequence) continue;
    const numbers = matches.map((path) => Number(group.pattern.exec(path)[1])).sort((a, b) => a - b);
    numbers.forEach((number, index) => {
      if (number !== index + 1) problems.push(`${group.name} are numbered ${numbers.join(", ")}: expected ${index + 1} and found ${number}`);
    });
  }
  return [...new Set(problems)];
}
