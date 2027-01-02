// SPDX-License-Identifier: MIT

// What `just audit` can truthfully claim about dependencies.
//
// The repository root's tools have no third-party package dependencies: mise pins every tool,
// and no package manifest sits at the root. No other directory may hold a manifest, lockfile or
// Dockerfile either. The spikes under docs/spikes/ keep their reports and the results data those
// quote. Their code was removed, because no check covered it and nobody updated its lockfiles,
// and it stays readable in git history at the commit each report links.

import { posix } from "node:path";

export const SPIKE_ROOT = "docs/spikes/";

// The only file types docs/spikes/ may hold: write-ups, results tables and figures. Anything else,
// including a type nobody has thought of yet, is treated as code.
export const SPIKE_EVIDENCE_EXTENSIONS = [".csv", ".json", ".md", ".png", ".svg", ".tsv", ".txt"];

// The sentence the docs must carry, matched with whitespace collapsed so it can wrap.
export const SPIKE_EVIDENCE_SENTENCE =
  "Files under `docs/spikes/` are the reports of closed spikes and the results data they quote: the code is not kept in this tree, and `just audit` fails on a code or dependency file there.";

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

// Every dependency file among the tracked paths.
export function inventoryDependencyFiles(paths) {
  return paths
    .map((path) => ({ path, kind: classifyDependencyFile(path) }))
    .filter((entry) => entry.kind !== null)
    .sort((left, right) => (left.path < right.path ? -1 : left.path > right.path ? 1 : 0));
}

export function validateDependencyBoundary(inventory) {
  return inventory.map((entry) => `${entry.path} is a ${entry.kind}: the tracked tree has no third-party dependencies, so this needs an audit policy`);
}

// Spike code must not come back under docs/spikes/. Dependency files are reported by the boundary above.
export function validateSpikeFiles(paths) {
  return paths
    .filter((path) => path.startsWith(SPIKE_ROOT) && classifyDependencyFile(path) === null && !SPIKE_EVIDENCE_EXTENSIONS.includes(posix.extname(path)))
    .map((path) => `${path} is not a report or results file (${SPIKE_EVIDENCE_EXTENSIONS.join(", ")}): keep spike code out of this tree and link the commit that holds it`);
}

export function validateSpikeEvidenceDocuments(documents) {
  const sentence = collapse(SPIKE_EVIDENCE_SENTENCE);
  return SPIKE_EVIDENCE_DOCUMENTS.filter((path) => !collapse(documents[path] ?? "").includes(sentence)).map(
    (path) => `${path} must say that spike code is not kept in this tree: "${SPIKE_EVIDENCE_SENTENCE}"`,
  );
}

function collapse(text) {
  return text.replace(/\s+/g, " ");
}
