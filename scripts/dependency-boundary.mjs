// SPDX-License-Identifier: MIT

// What `just audit` can truthfully claim about dependencies.
//
// The repository root's tools have no third-party package dependencies: mise pins every tool,
// and no package manifest sits at the root. The spikes under docs/spikes/ are different: they
// keep the manifests, lockfiles and Dockerfiles their measurements ran with, as archived
// evidence. The gate does not lint, test or install that code, and Dependabot watches only
// github-actions, so the audit lists those files rather than letting the root's claim cover them.
// A dependency file anywhere else is shipped-tree code under the zero-dependency claim, and fails.

import { posix } from "node:path";

export const SPIKE_ROOT = "docs/spikes/";

// The sentence the docs must carry, matched with whitespace collapsed so it can wrap.
export const SPIKE_EVIDENCE_SENTENCE =
  "Spike code under `docs/spikes/` is archived evidence: it is not linted, tested or dependency-monitored, and `just audit` lists its manifests, lockfiles and Dockerfiles without auditing them.";

// The documents that must say so: the spikes' index and the contributor guide.
export const SPIKE_EVIDENCE_DOCUMENTS = ["docs/README.md", "CONTRIBUTING.md"];

const MANIFESTS = new Set([
  "package.json",
  "deno.json",
  "deno.jsonc",
  "pyproject.toml",
  "setup.py",
  "setup.cfg",
  "Pipfile",
  "Cargo.toml",
  "go.mod",
  "Gemfile",
  "composer.json",
]);

const LOCKFILES = new Set([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lock",
  "bun.lockb",
  "deno.lock",
  "uv.lock",
  "poetry.lock",
  "pdm.lock",
  "Pipfile.lock",
  "Cargo.lock",
  "go.sum",
  "Gemfile.lock",
  "composer.lock",
]);

// Classify one repository-relative path, or return null when it is not a dependency file.
// mise's own .mise.toml and mise.lock are the root tool pins, which the root check covers.
export function classifyDependencyFile(path) {
  const name = posix.basename(path);
  if (MANIFESTS.has(name) || /^requirements[^/]*\.(?:txt|in)$/.test(name)) return "manifest";
  if (LOCKFILES.has(name)) return "lockfile";
  if (name === "Dockerfile" || name === "Containerfile" || /^Dockerfile\./.test(name) || name.endsWith(".Dockerfile")) return "dockerfile";
  return null;
}

// The number of packages a lockfile locks, or null when its format is not one this reads.
export function countLockedPackages(path, contents) {
  const name = posix.basename(path);
  if (["uv.lock", "poetry.lock", "pdm.lock", "Cargo.lock"].includes(name)) return (contents.match(/^\[\[package\]\]\s*$/gm) ?? []).length;
  if (name === "package-lock.json" || name === "npm-shrinkwrap.json") {
    const packages = JSON.parse(contents).packages ?? {};
    return Object.keys(packages).filter((key) => key !== "").length;
  }
  return null;
}

// Every dependency file among the tracked paths, with each lockfile's package count.
export function inventoryDependencyFiles(paths, readContents) {
  return paths
    .map((path) => ({ path, kind: classifyDependencyFile(path) }))
    .filter((entry) => entry.kind !== null)
    .map((entry) => (entry.kind === "lockfile" ? { ...entry, packages: countLockedPackages(entry.path, readContents(entry.path)) } : entry))
    .sort((left, right) => (left.path < right.path ? -1 : left.path > right.path ? 1 : 0));
}

export function validateDependencyBoundary(inventory) {
  return inventory
    .filter((entry) => !entry.path.startsWith(SPIKE_ROOT))
    .map((entry) => `${entry.path} is a ${entry.kind} outside ${SPIKE_ROOT}: the shipped tree has no third-party dependencies, so this needs an audit policy, or belongs in a spike`);
}

export function validateSpikeEvidenceDocuments(documents) {
  const sentence = collapse(SPIKE_EVIDENCE_SENTENCE);
  return SPIKE_EVIDENCE_DOCUMENTS.filter((path) => !collapse(documents[path] ?? "").includes(sentence)).map(
    (path) => `${path} must say that spike code is archived evidence outside the gate: "${SPIKE_EVIDENCE_SENTENCE}"`,
  );
}

export function describeSpikeEvidence(inventory) {
  const spikes = inventory.filter((entry) => entry.path.startsWith(SPIKE_ROOT));
  const lockfiles = spikes.filter((entry) => entry.kind === "lockfile");
  const total = lockfiles.reduce((sum, entry) => sum + (entry.packages ?? 0), 0);
  const lines = [
    `Listed ${spikes.length} dependency files under ${SPIKE_ROOT} as archived spike evidence outside the gate: not linted, tested, installed or dependency-monitored.`,
  ];
  for (const entry of spikes) {
    const detail = entry.kind !== "lockfile" ? entry.kind : entry.packages === null ? "lockfile, package count not read" : `lockfile, ${entry.packages} packages`;
    lines.push(`  ${entry.path} (${detail})`);
  }
  lines.push(`The ${lockfiles.length} spike lockfiles lock ${total} packages in total.`);
  return lines;
}

function collapse(text) {
  return text.replace(/\s+/g, " ");
}
