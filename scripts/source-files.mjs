// SPDX-License-Identifier: MIT

import { existsSync, readFileSync } from "node:fs";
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
  { name: "repository scripts", pattern: /^scripts\/[a-z0-9.-]+\.(mjs|py|sh)$/ },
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

// The committed required-file list: anchors (files no pattern covers, edited by hand) plus every tracked file a
// group matches (written by `just sync-required-files`). Validation fails when a listed file is missing, which
// is an accidental deletion, and when a tracked file a group matches is not listed, which is an unreviewed addition.
// An intentional deletion or addition is therefore a reviewed change to this list.
export const REQUIRED_LIST = "scripts/required-files.txt";

export function readRequiredList(root) {
  return readFileSync(resolve(root, REQUIRED_LIST), "utf8").split("\n").filter(Boolean);
}

export function groupMembers(paths) {
  return paths.filter((path) => !isExcluded(path) && REQUIRED_GROUPS.some((group) => group.pattern.test(path)));
}

export function requiredListProblems(root) {
  const tracked = trackedPaths(root);
  const listed = readRequiredList(root);
  const problems = listed.filter((path) => !existsSync(resolve(root, path))).map((path) => `required file is missing: ${path}`);
  const known = new Set(listed);
  for (const path of groupMembers(tracked)) {
    if (!known.has(path)) problems.push(`tracked file is not in ${REQUIRED_LIST}: ${path} (run \`just sync-required-files\` and review the change)`);
  }
  problems.push(...requiredGroupProblems(tracked).map((problem) => `required group is incomplete: ${problem}`));
  return problems;
}

// The list as it should be committed: every listed file no group covers, plus every tracked group member, sorted.
export function syncedRequiredList(root) {
  const covers = (path) => REQUIRED_GROUPS.some((group) => group.pattern.test(path));
  const anchors = readRequiredList(root).filter((path) => !covers(path));
  return [...new Set([...anchors, ...groupMembers(trackedPaths(root))])].sort();
}
