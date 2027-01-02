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
  inventoryDependencyFiles,
  validateDependencyBoundary,
  validateSpikeEvidenceDocuments,
  validateSpikeFiles,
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
  assert.equal(classifyDependencyFile("services/api/pyproject.toml"), "manifest");
  assert.equal(classifyDependencyFile("services/requirements-dev.txt"), "manifest");
  assert.equal(classifyDependencyFile("docs/spikes/x/uv.lock"), "lockfile");
  assert.equal(classifyDependencyFile("web/package-lock.json"), "lockfile");
  assert.equal(classifyDependencyFile("docs/spikes/x/Dockerfile"), "dockerfile");
  assert.equal(classifyDependencyFile("deploy/api.Dockerfile"), "dockerfile");
  assert.equal(classifyDependencyFile(".mise.toml"), null);
  assert.equal(classifyDependencyFile("mise.lock"), null);
  assert.equal(classifyDependencyFile("docs/spikes/x/measure.py"), null);
});

test("a dependency file fails the boundary in any directory, docs/spikes/ included", () => {
  const inventory = inventoryDependencyFiles(["services/api/uv.lock", "docs/spikes/x/uv.lock", "docs/spikes/x/pyproject.toml", "README.md"]);
  assert.deepEqual(
    inventory.map((entry) => entry.path),
    ["docs/spikes/x/pyproject.toml", "docs/spikes/x/uv.lock", "services/api/uv.lock"],
  );
  const errors = validateDependencyBoundary(inventory);
  assert.equal(errors.length, 3);
  assert.match(errors[1], /^docs\/spikes\/x\/uv\.lock is a lockfile: the tracked tree has no third-party dependencies/);
});

test("docs/spikes/ accepts reports and results data, and rejects code of any type", () => {
  const evidence = ["docs/spikes/x.md", "docs/spikes/x/results/eval.json", "docs/spikes/x/data/labels.tsv", "docs/spikes/x/figure.png"];
  assert.deepEqual(validateSpikeFiles(evidence), []);
  const code = ["run.py", "run.sh", "lib.mjs", "query.sql", "notebook.ipynb", "index.html", "main.rs", "Makefile", ".gitignore"].map((name) => `docs/spikes/x/${name}`);
  assert.equal(validateSpikeFiles(code).length, code.length);
  assert.match(validateSpikeFiles(code)[0], /^docs\/spikes\/x\/run\.py is not a report or results file/);
  // Only docs/spikes/ is limited, and a dependency file is the boundary's to report.
  assert.deepEqual(validateSpikeFiles(["scripts/run.py", "docs/spikes-old/run.py", "docs/spikes/x/uv.lock"]), []);
});

test("each document must carry the archived-evidence sentence, which may wrap", () => {
  const wrapped = `Intro.\n\n${SPIKE_EVIDENCE_SENTENCE.replaceAll(", ", ",\n  ")}\n`;
  assert.deepEqual(validateSpikeEvidenceDocuments(Object.fromEntries(SPIKE_EVIDENCE_DOCUMENTS.map((path) => [path, wrapped]))), []);
  const errors = validateSpikeEvidenceDocuments({ "docs/README.md": wrapped, "CONTRIBUTING.md": "Run just check." });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /^CONTRIBUTING\.md must say that spike code is not kept in this tree/);
});

test("just audit passes on this tree and says what it verified", () => {
  const result = audit(ROOT);
  assert.equal(result.status, 0, result.stderr);
  const lines = result.stdout.split("\n");
  assert.equal(lines[0], ROOT_MESSAGE);
  assert.match(lines[1], /no tracked directory holds a manifest, lockfile or Dockerfile, and that docs\/spikes\/ holds only reports and results data/);
});

test("in a copy of the tree, a tracked lockfile, spike code or a missing docs sentence fails just audit", () => {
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
    assert.match(sneaked.stderr, /services\/api\/uv\.lock is a lockfile/);
    git(scratch, "rm", "--quiet", "--force", "services/api/uv.lock");

    mkdirSync(join(scratch, "docs/spikes/gm-x"), { recursive: true });
    writeFileSync(join(scratch, "docs/spikes/gm-x/run.py"), "print(1)\n", "utf8");
    git(scratch, "add", "docs/spikes/gm-x/run.py");
    const code = audit(scratch);
    assert.notEqual(code.status, 0, code.stdout);
    assert.match(code.stderr, /docs\/spikes\/gm-x\/run\.py is not a report or results file/);
    git(scratch, "rm", "--quiet", "--force", "docs/spikes/gm-x/run.py");

    const contributing = join(scratch, "CONTRIBUTING.md");
    writeFileSync(contributing, readFileSync(contributing, "utf8").replace(SPIKE_EVIDENCE_SENTENCE, ""), "utf8");
    const undocumented = audit(scratch);
    assert.notEqual(undocumented.status, 0, undocumented.stdout);
    assert.match(undocumented.stderr, /CONTRIBUTING\.md must say that spike code is not kept in this tree/);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
