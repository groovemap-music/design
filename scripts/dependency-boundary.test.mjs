// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import test from "node:test";

import {
  SPIKE_EVIDENCE_DOCUMENTS,
  SPIKE_EVIDENCE_SENTENCE,
  classifyDependencyFile,
  countLockedPackages,
  describeSpikeEvidence,
  inventoryDependencyFiles,
  validateDependencyBoundary,
  validateSpikeEvidenceDocuments,
} from "./dependency-boundary.mjs";
import { ROOT } from "./tooling.mjs";

const ROOT_MESSAGE =
  "Verified that the repository root's tools have zero third-party dependencies: mise pins every tool, and no package manifest sits at the root.";

// No git environment from a hook or parent repository, and no NODE_TEST_CONTEXT for the child.
const environment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_") && key !== "NODE_TEST_CONTEXT"));

function audit(directory) {
  return spawnSync(process.execPath, ["scripts/validate.mjs", "--dependencies"], { cwd: directory, env: environment, encoding: "utf8" });
}

function git(directory, ...arguments_) {
  const result = spawnSync("git", ["-c", "core.hooksPath=/dev/null", ...arguments_], { cwd: directory, env: environment, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test("dependency files are classified by name, and mise's root pins are not among them", () => {
  assert.equal(classifyDependencyFile("docs/spikes/x/pyproject.toml"), "manifest");
  assert.equal(classifyDependencyFile("services/requirements-dev.txt"), "manifest");
  assert.equal(classifyDependencyFile("docs/spikes/x/uv.lock"), "lockfile");
  assert.equal(classifyDependencyFile("web/package-lock.json"), "lockfile");
  assert.equal(classifyDependencyFile("docs/spikes/x/Dockerfile"), "dockerfile");
  assert.equal(classifyDependencyFile("deploy/api.Dockerfile"), "dockerfile");
  assert.equal(classifyDependencyFile(".mise.toml"), null);
  assert.equal(classifyDependencyFile("mise.lock"), null);
  assert.equal(classifyDependencyFile("docs/spikes/x/measure.py"), null);
});

test("lockfile package counts read uv and npm lockfiles", () => {
  assert.equal(countLockedPackages("uv.lock", 'version = 1\n\n[[package]]\nname = "a"\n\n[[package]]\nname = "b"\n'), 2);
  assert.equal(countLockedPackages("package-lock.json", JSON.stringify({ packages: { "": {}, "node_modules/a": {}, "node_modules/b": {} } })), 2);
  assert.equal(countLockedPackages("yarn.lock", "a@1:\n"), null);
});

test("a dependency file outside docs/spikes/ fails the boundary, and spike files pass it", () => {
  const inventory = inventoryDependencyFiles(["docs/spikes/x/uv.lock", "docs/spikes/x/pyproject.toml", "services/api/uv.lock", "README.md"], () => "[[package]]\n");
  assert.deepEqual(
    inventory.map((entry) => entry.path),
    ["docs/spikes/x/pyproject.toml", "docs/spikes/x/uv.lock", "services/api/uv.lock"],
  );
  const errors = validateDependencyBoundary(inventory);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /^services\/api\/uv\.lock is a lockfile outside docs\/spikes\//);
  // A path that only starts with the spike directory's name is not inside it.
  assert.equal(validateDependencyBoundary(inventoryDependencyFiles(["docs/spikes-old/uv.lock"], () => "")).length, 1);
});

test("the spike evidence is described with each lockfile's package count and the total", () => {
  const lines = describeSpikeEvidence([
    { path: "docs/spikes/a/Dockerfile", kind: "dockerfile" },
    { path: "docs/spikes/a/uv.lock", kind: "lockfile", packages: 12 },
    { path: "docs/spikes/b/uv.lock", kind: "lockfile", packages: 9 },
  ]);
  assert.match(lines[0], /3 dependency files under docs\/spikes\/ as archived spike evidence outside the gate/);
  assert.ok(lines.includes("  docs/spikes/a/uv.lock (lockfile, 12 packages)"));
  assert.equal(lines.at(-1), "The 2 spike lockfiles lock 21 packages in total.");
});

test("each document must carry the archived-evidence sentence, which may wrap", () => {
  const wrapped = `Intro.\n\n${SPIKE_EVIDENCE_SENTENCE.replaceAll(", ", ",\n  ")}\n`;
  assert.deepEqual(validateSpikeEvidenceDocuments(Object.fromEntries(SPIKE_EVIDENCE_DOCUMENTS.map((path) => [path, wrapped]))), []);
  const errors = validateSpikeEvidenceDocuments({ "docs/README.md": wrapped, "CONTRIBUTING.md": "Run just check." });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /^CONTRIBUTING\.md must say that spike code is archived evidence/);
});

test("just audit scopes its zero-dependency claim to the root and lists every tracked spike lockfile with its count", () => {
  const result = audit(ROOT);
  assert.equal(result.status, 0, result.stderr);
  const lines = result.stdout.split("\n");
  // The old message claimed a repository-wide boundary while only looking at the root.
  assert.ok(!result.stdout.includes("Verified the exact zero-dependency tool boundary."), result.stdout);
  assert.equal(lines[0], ROOT_MESSAGE);
  const lockfiles = git(ROOT, "ls-files", "-z", "--", "*uv.lock").split("\0").filter(Boolean);
  assert.ok(lockfiles.length > 0);
  let total = 0;
  for (const path of lockfiles) {
    const packages = (readFileSync(join(ROOT, path), "utf8").match(/^\[\[package\]\]\s*$/gm) ?? []).length;
    total += packages;
    assert.ok(lines.includes(`  ${path} (lockfile, ${packages} packages)`), `${path} is missing from:\n${result.stdout}`);
  }
  assert.ok(lines.includes(`The ${lockfiles.length} spike lockfiles lock ${total} packages in total.`), result.stdout);
});

test("in a copy of the tree, a tracked lockfile outside docs/spikes/ or a missing docs sentence fails just audit", () => {
  const scratch = mkdtempSync(join(tmpdir(), "dependency-boundary-"));
  const skip = new Set([".git", ".build", "node_modules", "coverage"]);
  try {
    cpSync(ROOT, scratch, { recursive: true, filter: (source) => !skip.has(relative(ROOT, source).split(sep)[0]) });
    git(scratch, "init", "--quiet");
    git(scratch, "add", "--all");
    const clean = audit(scratch);
    assert.equal(clean.status, 0, clean.stderr);

    mkdirSync(join(scratch, "services/api"), { recursive: true });
    writeFileSync(join(scratch, "services/api/uv.lock"), 'version = 1\n\n[[package]]\nname = "requests"\n', "utf8");
    git(scratch, "add", "services/api/uv.lock");
    const sneaked = audit(scratch);
    assert.notEqual(sneaked.status, 0, sneaked.stdout);
    assert.match(sneaked.stderr, /services\/api\/uv\.lock is a lockfile outside docs\/spikes\//);
    git(scratch, "rm", "--quiet", "--force", "services/api/uv.lock");

    const contributing = join(scratch, "CONTRIBUTING.md");
    writeFileSync(contributing, readFileSync(contributing, "utf8").replace(SPIKE_EVIDENCE_SENTENCE, ""), "utf8");
    const undocumented = audit(scratch);
    assert.notEqual(undocumented.status, 0, undocumented.stdout);
    assert.match(undocumented.stderr, /CONTRIBUTING\.md must say that spike code is archived evidence/);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
