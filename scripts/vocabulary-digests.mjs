// SPDX-License-Identifier: MIT

// The vendored v1 vocabularies are a byte-for-byte contract: consumers pin a reviewed digest of each one. This module
// holds the reviewed digest of every vendored vocabulary and schema (taxonomy/vocabularies.sha256) against the bytes
// on disk and against the promotion record each vocabulary's README states, so that re-routing a value, loosening a
// schema, or editing a recorded digest cannot pass the gate unnoticed. `just vocab-sync` writes those digests; the
// deliberate, reviewed second edits are the golden tables and the CHANGELOG.md line.

import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { sha256 } from "./tooling.mjs";

export const VOCABULARY_MANIFEST = "taxonomy/vocabularies.sha256";

export const VENDORED_VOCABULARIES = [
  {
    name: "media",
    directory: "taxonomy/media/v1",
    vocabulary: "media-taxonomy.json",
    schemas: ["media-block.schema.json", "media-taxonomy.schema.json"],
    readme: "taxonomy/media/README.md",
  },
  {
    name: "identity",
    directory: "taxonomy/identity/v1",
    vocabulary: "identity-vocabulary.json",
    schemas: ["identity-vocabulary.schema.json"],
    readme: "taxonomy/identity/README.md",
  },
  {
    name: "events",
    directory: "taxonomy/events/v1",
    vocabulary: "event-types.json",
    schemas: ["event-envelope.schema.json", "event-types.schema.json", "impression.schema.json"],
    readme: "taxonomy/events/README.md",
  },
  {
    name: "identifiers",
    directory: "taxonomy/identifiers/v1",
    vocabulary: "identifier-types.json",
    schemas: ["identifier-block.schema.json", "identifier-types.schema.json"],
    readme: "taxonomy/identifiers/README.md",
  },
  {
    name: "company-roles",
    directory: "taxonomy/company-roles/v1",
    vocabulary: "company-roles.json",
    schemas: ["company-block.schema.json", "company-roles.schema.json"],
    readme: "taxonomy/company-roles/README.md",
  },
];

const MANIFEST_ENTRY = /^([a-f0-9]{64}) {2}(taxonomy\/[a-z0-9-]+\/v1\/[a-z0-9.-]+\.json)$/;
const PROMOTION_RECORD = /^The canonical v1 bytes have SHA-256\n`([^`\n]*)`\./m;

function byCodePoint(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function vocabularyFiles(family) {
  return [family.vocabulary, ...family.schemas].map((file) => `${family.directory}/${file}`);
}

export function parseDigestManifest(text) {
  const errors = [];
  const entries = new Map();
  if (typeof text !== "string" || text === "") return { entries, errors: [`${VOCABULARY_MANIFEST} is empty`] };
  if (!text.endsWith("\n")) errors.push(`${VOCABULARY_MANIFEST} must end with a newline`);
  const paths = [];
  for (const line of text.replace(/\n$/, "").split("\n")) {
    const match = line.match(MANIFEST_ENTRY);
    if (!match) {
      errors.push(`${VOCABULARY_MANIFEST} has an invalid entry: ${JSON.stringify(line)}`);
      continue;
    }
    const [, digest, path] = match;
    if (entries.has(path)) errors.push(`${VOCABULARY_MANIFEST} lists ${path} more than once`);
    entries.set(path, digest);
    paths.push(path);
  }
  if (JSON.stringify(paths) !== JSON.stringify([...paths].sort(byCodePoint))) errors.push(`${VOCABULARY_MANIFEST} entries must be sorted by path`);
  return { entries, errors };
}

// The digest a README's "Current promotion record" section names as the canonical v1 bytes, or null when the
// section or its digest sentence is missing.
export function readPromotionRecord(markdown) {
  const section = String(markdown ?? "").split(/^## /m).find((part) => part.startsWith("Current promotion record\n"));
  return section?.match(PROMOTION_RECORD)?.[1] ?? null;
}

// inputs.manifest: the manifest text. inputs.digests: path -> SHA-256 of every *.json directly inside each vendored
// v1 directory, as found on disk. inputs.readmes: README path -> text. names: the vocabularies to check (all by
// default); manifest-wide errors are always reported.
export function validateVocabularyDigests(inputs, names = VENDORED_VOCABULARIES.map((family) => family.name)) {
  const { entries, errors } = parseDigestManifest(inputs?.manifest);
  const digests = inputs?.digests ?? {};
  const readmes = inputs?.readmes ?? {};
  const covered = new Set(VENDORED_VOCABULARIES.flatMap(vocabularyFiles));
  for (const path of entries.keys()) {
    if (!covered.has(path)) errors.push(`${VOCABULARY_MANIFEST} lists ${path}, which is not a vendored v1 vocabulary or schema`);
  }
  for (const name of names) {
    const family = VENDORED_VOCABULARIES.find((candidate) => candidate.name === name);
    if (!family) {
      errors.push(`unknown vendored vocabulary: ${name}`);
      continue;
    }
    const files = vocabularyFiles(family);
    for (const path of Object.keys(digests).filter((candidate) => candidate.startsWith(`${family.directory}/`)).sort(byCodePoint)) {
      if (!files.includes(path)) errors.push(`${path} is a v1 ${family.name} file with no reviewed digest; add it to ${VOCABULARY_MANIFEST} and to the vendored set`);
    }
    for (const path of files) {
      const reviewed = entries.get(path);
      const actual = digests[path];
      if (reviewed === undefined) {
        errors.push(`${path} has no reviewed digest in ${VOCABULARY_MANIFEST}`);
      } else if (actual === undefined) {
        errors.push(`${path} is missing`);
      } else if (actual !== reviewed) {
        errors.push(`${path} differs from its reviewed digest in ${VOCABULARY_MANIFEST} (reviewed ${reviewed}, found ${actual}); review the change, then run \`just vocab-sync\``);
      }
    }
    const vocabularyPath = files[0];
    const recorded = readPromotionRecord(readmes[family.readme]);
    const reviewed = entries.get(vocabularyPath);
    if (recorded === null) {
      errors.push(`${family.readme} has no "Current promotion record" naming the canonical v1 SHA-256 of ${vocabularyPath}`);
    } else if (reviewed !== undefined && recorded !== reviewed) {
      errors.push(`${family.readme} promotion record names ${recorded} as the canonical v1 bytes, but the reviewed digest of ${vocabularyPath} in ${VOCABULARY_MANIFEST} is ${reviewed}`);
    }
  }
  return errors;
}

export function collectVocabularyInputs(root) {
  const digests = {};
  const readmes = {};
  for (const family of VENDORED_VOCABULARIES) {
    const entries = readdirSync(resolve(root, family.directory), { withFileTypes: true });
    for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith(".json"))) {
      const path = `${family.directory}/${entry.name}`;
      digests[path] = sha256(readFileSync(resolve(root, path)));
    }
    readmes[family.readme] = readFileSync(resolve(root, family.readme), "utf8");
  }
  return { manifest: readFileSync(resolve(root, VOCABULARY_MANIFEST), "utf8"), digests, readmes };
}
