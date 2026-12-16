// SPDX-License-Identifier: MIT

// A vendored vocabulary's contract is more than its vocabulary bytes: consumers also vendor its schemas and replay
// its conformance fixtures. Each vendored v1 directory therefore carries one contract manifest (v1/contract.sha256)
// listing the SHA-256 of every file in that directory, fixtures included, and the manifest's own SHA-256 is the one
// digest a consumer pins. CHANGELOG.md records one line per contract change: the new contract digest and who must
// re-vendor. Adding, editing, or removing a fixture or schema now moves a digest consumers watch, and the gate fails
// until the manifest and a changelog line move with it.
//
//   node scripts/contract-manifests.mjs --write   rewrite every contract manifest from the bytes on disk
//   node scripts/contract-manifests.mjs           print each contract's digest

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ROOT, sha256 } from "./tooling.mjs";
import { VENDORED_VOCABULARIES } from "./vocabulary-digests.mjs";

export const CONTRACT_MANIFEST = "contract.sha256";
export const CHANGELOG = "CHANGELOG.md";

const CHANGELOG_SECTION = "Contract changes";
const CHANGELOG_HEADER = "| Date | Contract | Contract SHA-256 | Change | Must re-vendor |";
const MANIFEST_ENTRY = /^([a-f0-9]{64}) {2}((?:[a-z0-9][a-z0-9_.-]*\/)*[a-z0-9][a-z0-9_.-]*)$/;
const REPOSITORY_NAME = /^[a-z0-9][a-z0-9-]*$/;

function byCodePoint(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function contractManifestPath(family) {
  return `${family.directory}/${CONTRACT_MANIFEST}`;
}

// The contract key a handoff field is named after: "company-roles" -> "company_roles".
export function contractKey(family) {
  return family.name.replaceAll("-", "_");
}

// Every regular file under a vendored v1 directory, relative to it and sorted by code point, except the manifest
// itself and dotfiles (editor and operating-system droppings are not part of a contract).
export function listContractFiles(root, family) {
  const files = [];
  const walk = (relative) => {
    for (const entry of readdirSync(resolve(root, family.directory, relative), { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const path = relative === "" ? entry.name : `${relative}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && path !== CONTRACT_MANIFEST) files.push(path);
    }
  };
  walk("");
  return files.sort(byCodePoint);
}

// digests: path relative to the v1 directory -> SHA-256. The output is what `shasum -a 256 -c contract.sha256`
// accepts from inside the vendored v1 directory.
export function renderContractManifest(digests) {
  return Object.keys(digests)
    .sort(byCodePoint)
    .map((path) => `${digests[path]}  ${path}\n`)
    .join("");
}

export function parseContractManifest(text, label) {
  const errors = [];
  const entries = new Map();
  if (typeof text !== "string" || text === "") return { entries, errors: [`${label} is missing or empty`] };
  if (!text.endsWith("\n")) errors.push(`${label} must end with a newline`);
  const paths = [];
  for (const line of text.replace(/\n$/, "").split("\n")) {
    const match = line.match(MANIFEST_ENTRY);
    if (!match) {
      errors.push(`${label} has an invalid entry: ${JSON.stringify(line)}`);
      continue;
    }
    const [, digest, path] = match;
    if (entries.has(path)) errors.push(`${label} lists ${path} more than once`);
    entries.set(path, digest);
    paths.push(path);
  }
  if (JSON.stringify(paths) !== JSON.stringify([...paths].sort(byCodePoint))) errors.push(`${label} entries must be sorted by path`);
  return { entries, errors };
}

function splitRow(line) {
  if (!line.startsWith("|") || !line.endsWith("|")) return null;
  return line
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());
}

// The "Contract changes" table of CHANGELOG.md, oldest first: one row per contract change.
export function parseChangelog(text) {
  const errors = [];
  const entries = [];
  const section = String(text ?? "")
    .split(/^## /m)
    .find((part) => part.startsWith(`${CHANGELOG_SECTION}\n`));
  if (section === undefined) return { entries, errors: [`${CHANGELOG} has no "## ${CHANGELOG_SECTION}" section`] };
  const lines = section.split("\n").filter((line) => line.startsWith("|"));
  if (lines[0] !== CHANGELOG_HEADER) errors.push(`${CHANGELOG} contract table must start with the header ${CHANGELOG_HEADER}`);
  if (!/^\|(?: *:?-+:? *\|){5}$/.test(lines[1] ?? "")) errors.push(`${CHANGELOG} contract table is missing its header separator row`);
  let previousDate = "";
  for (const line of lines.slice(2)) {
    const cells = splitRow(line);
    if (cells === null || cells.length !== 5) {
      errors.push(`${CHANGELOG} has a malformed contract row: ${JSON.stringify(line)}`);
      continue;
    }
    const [date, contract, digest, change, revendor] = cells;
    const label = `${CHANGELOG} row ${JSON.stringify(`${date} ${contract}`)}`;
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
    if (parsedDate === null || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      errors.push(`${label} has an invalid date; use YYYY-MM-DD`);
    } else {
      if (date < previousDate) errors.push(`${label} is out of order; rows are oldest first`);
      previousDate = date;
    }
    const sha = digest.match(/^`([a-f0-9]{64})`$/)?.[1];
    if (sha === undefined) errors.push(`${label} must name the contract SHA-256 as one backticked 64-digit hex digest`);
    if (change === "") errors.push(`${label} must say what changed`);
    const repositories = revendor.split(",").map((name) => name.trim());
    if (revendor === "" || repositories.some((name) => !REPOSITORY_NAME.test(name))) {
      errors.push(`${label} must name who must re-vendor as comma-separated repository names`);
    }
    entries.push({ date, contract, sha256: sha ?? null, change, revendor: repositories, line });
  }
  return { entries, errors };
}

// inputs.manifests: family name -> manifest text (undefined when absent). inputs.files: family name -> { path
// relative to the v1 directory -> SHA-256 of the bytes on disk }. inputs.changelog: CHANGELOG.md text.
// inputs.repositories (optional): the catalog's repository names, which every re-vendor target must be one of.
// names: the contracts to check (all by default); changelog-wide errors are always reported.
export function validateContractManifests(inputs, names = VENDORED_VOCABULARIES.map((family) => family.name)) {
  const errors = [];
  const { entries: rows, errors: changelogErrors } = parseChangelog(inputs?.changelog);
  errors.push(...changelogErrors);
  const known = new Set(VENDORED_VOCABULARIES.map((family) => family.name));
  const repositories = inputs?.repositories ? new Set(inputs.repositories) : null;
  for (const row of rows) {
    if (!known.has(row.contract)) errors.push(`${CHANGELOG} names an unknown contract ${JSON.stringify(row.contract)}; contracts are ${[...known].join(", ")}`);
    for (const name of repositories === null ? [] : row.revendor.filter((repository) => !repositories.has(repository))) {
      errors.push(`${CHANGELOG} row ${JSON.stringify(`${row.date} ${row.contract}`)} names ${name}, which is not a catalog repository`);
    }
  }
  for (const name of names) {
    const family = VENDORED_VOCABULARIES.find((candidate) => candidate.name === name);
    if (!family) {
      errors.push(`unknown vendored vocabulary: ${name}`);
      continue;
    }
    const label = contractManifestPath(family);
    const manifest = inputs?.manifests?.[name];
    const { entries, errors: manifestErrors } = parseContractManifest(manifest, label);
    errors.push(...manifestErrors);
    const onDisk = inputs?.files?.[name] ?? {};
    for (const path of Object.keys(onDisk).sort(byCodePoint)) {
      if (!entries.has(path)) errors.push(`${family.directory}/${path} is part of the ${name} contract but ${label} does not list it; regenerate the manifest and add a ${CHANGELOG} line naming who must re-vendor`);
    }
    for (const [path, reviewed] of entries) {
      const actual = onDisk[path];
      if (actual === undefined) errors.push(`${label} lists ${path}, which is missing from ${family.directory}`);
      else if (actual !== reviewed) errors.push(`${family.directory}/${path} differs from ${label} (listed ${reviewed}, found ${actual}); regenerate the manifest and add a ${CHANGELOG} line naming who must re-vendor`);
    }
    const history = rows.filter((row) => row.contract === name);
    for (let index = 1; index < history.length; index += 1) {
      if (history[index].sha256 !== null && history[index].sha256 === history[index - 1].sha256) {
        errors.push(`${CHANGELOG} lists the ${name} contract ${history[index].sha256} twice in a row; one line per contract change`);
      }
    }
    if (typeof manifest !== "string" || manifest === "") continue;
    const current = sha256(manifest);
    const latest = history.at(-1);
    if (latest === undefined) {
      errors.push(`${CHANGELOG} has no line for the ${name} contract; its current digest is ${current}`);
    } else if (latest.sha256 !== current) {
      errors.push(`the ${name} contract is now ${current}, but the latest ${CHANGELOG} line for it names ${latest.sha256}; add a line for this change naming who must re-vendor`);
    }
  }
  return errors;
}

export function collectContractInputs(root = ROOT) {
  const readOptional = (path) => {
    try {
      return readFileSync(resolve(root, path), "utf8");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      return undefined;
    }
  };
  const manifests = {};
  const files = {};
  for (const family of VENDORED_VOCABULARIES) {
    manifests[family.name] = readOptional(contractManifestPath(family));
    files[family.name] = Object.fromEntries(listContractFiles(root, family).map((path) => [path, sha256(readFileSync(resolve(root, family.directory, path)))]));
  }
  const catalog = JSON.parse(readFileSync(resolve(root, "catalog/repositories.json"), "utf8"));
  return {
    manifests,
    files,
    changelog: readOptional(CHANGELOG),
    repositories: catalog.repositories.map((repository) => repository.name),
  };
}

// The handoff fields for every contract: its manifest path, the SHA-256 a consumer pins, and how many files it
// covers. Throws when any contract fails the gate, so a handoff never names an unreviewed contract.
export function contractHandoff(inputs) {
  const errors = validateContractManifests(inputs);
  if (errors.length > 0) throw new Error(`contract manifests:\n- ${errors.join("\n- ")}`);
  const fields = {};
  for (const family of VENDORED_VOCABULARIES) {
    const key = contractKey(family);
    const manifest = inputs.manifests[family.name];
    fields[`${key}_contract_path`] = contractManifestPath(family);
    fields[`${key}_contract_sha256`] = sha256(manifest);
    fields[`${key}_contract_file_count`] = parseContractManifest(manifest, contractManifestPath(family)).entries.size;
  }
  return fields;
}

function main(arguments_) {
  if (arguments_.length > 1 || (arguments_.length === 1 && arguments_[0] !== "--write")) {
    throw new Error("usage: node scripts/contract-manifests.mjs [--write]");
  }
  const inputs = collectContractInputs(ROOT);
  for (const family of VENDORED_VOCABULARIES) {
    const manifest = renderContractManifest(inputs.files[family.name]);
    if (arguments_[0] === "--write") writeFileSync(resolve(ROOT, contractManifestPath(family)), manifest, "utf8");
    process.stdout.write(`${sha256(manifest)}  ${contractManifestPath(family)}\n`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
