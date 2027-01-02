// SPDX-License-Identifier: MIT

// One vocabulary edit is copied into many files: the event envelope and impression enumerations, ADR 0010's list, the
// reviewed digests, each contract manifest, each README's promotion record, and the required-file list. This script
// writes every one of those copies from its source. Two edits stay by hand, because they are the review: the golden
// table in scripts/vocabulary-golden.test.mjs, and the CHANGELOG.md line that says who must re-vendor.
//
//   node scripts/vocab-sync.mjs    rewrite every stale copy (`just vocab-sync`)
//
// The vocabulary recipes (`just events`, `just taxonomy`, and so on) fail while a copy is stale and name this recipe.

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { extractGeneratedSection, replaceGeneratedSection } from "./brand-consumers.mjs";
import { contractManifestPath, listContractFiles, renderContractManifest } from "./contract-manifests.mjs";
import { REQUIRED_LIST, syncedRequiredList } from "./source-files.mjs";
import { GateError, ROOT, runGate, sha256 } from "./tooling.mjs";
import { VENDORED_VOCABULARIES, VOCABULARY_MANIFEST, vocabularyFiles } from "./vocabulary-digests.mjs";
import { BEGIN_PINS, END_PINS, loadVocabularyConsumers, renderPromotionRecord } from "./vocabulary-consumers.mjs";

const EVENTS = "taxonomy/events/v1";
export const EVENT_ADR = "docs/adr/0010-first-party-events-consent-and-deletion.md";
const ADR_LIST = /^```\n((?:[a-z_]+\.[a-z_]+\n)+)```$/gm;

// Rewrite one `"<name>": { "enum": [...] }` in a schema's text and leave every other byte, and the array's own
// one-line or one-per-line layout, as it is.
export function replaceEnum(text, name, values, path) {
  const pattern = new RegExp(`("${name}":\\s*\\{\\s*"enum":\\s*\\[)([^\\]]*)(\\])`);
  const match = pattern.exec(text);
  if (!match) throw new GateError(`${path} declares no ${name} enumeration`);
  const indent = /^\n\s*/.exec(match[2])?.[0];
  const items = values.map((value) => JSON.stringify(value));
  const body = indent === undefined ? items.join(", ") : `${indent}${items.join(`,${indent}`)}${/\n\s*$/.exec(match[2])[0]}`;
  return text.replace(pattern, (_, open, __, close) => `${open}${body}${close}`);
}

// The ADR's newest list holds every declared type that no earlier list names, in the vocabulary's order.
export function syncAdrList(text, ids) {
  const blocks = [...text.matchAll(ADR_LIST)];
  const newest = blocks.at(-1);
  if (!newest) throw new GateError(`${EVENT_ADR} holds no list of event types`);
  const earlier = new Set(blocks.slice(0, -1).flatMap((block) => block[1].trim().split("\n")));
  const listed = ids.filter((id) => !earlier.has(id));
  if (listed.length === 0) return text;
  return `${text.slice(0, newest.index)}\`\`\`\n${listed.join("\n")}\n\`\`\`${text.slice(newest.index + newest[0].length)}`;
}

// Every generated copy as it should be on disk: repository path -> text. Later copies are computed from the earlier
// ones, not from disk, so one pass settles all of them.
export function vocabularyCopies(root = ROOT) {
  const copies = new Map();
  const read = (path) => copies.get(path) ?? readFileSync(resolve(root, path), "utf8");
  const digest = (path) => sha256(copies.get(path) ?? readFileSync(resolve(root, path)));

  const vocabulary = JSON.parse(read(`${EVENTS}/event-types.json`));
  const ids = vocabulary.event_types.map((type) => type.id);
  for (const [file, name, values] of [
    ["event-envelope.schema.json", "eventTypeId", ids],
    ["impression.schema.json", "surfaceId", vocabulary.surfaces.map((surface) => surface.id)],
  ]) {
    const path = `${EVENTS}/${file}`;
    copies.set(path, replaceEnum(read(path), name, values, path));
  }
  copies.set(EVENT_ADR, syncAdrList(read(EVENT_ADR), ids));

  const reviewed = VENDORED_VOCABULARIES.flatMap(vocabularyFiles).sort();
  copies.set(VOCABULARY_MANIFEST, reviewed.map((path) => `${digest(path)}  ${path}\n`).join(""));

  const consumers = loadVocabularyConsumers(root);
  for (const family of VENDORED_VOCABULARIES) {
    const files = Object.fromEntries(listContractFiles(root, family).map((file) => [file, digest(`${family.directory}/${file}`)]));
    copies.set(contractManifestPath(family), renderContractManifest(files));
    const digests = Object.fromEntries(Object.entries(files).map(([file, value]) => [`${family.directory}/${file}`, value]));
    digests[contractManifestPath(family)] = digest(contractManifestPath(family));
    const section = renderPromotionRecord(family, consumers, digests);
    copies.set(family.readme, replaceGeneratedSection(read(family.readme), section, { begin: BEGIN_PINS, end: END_PINS, path: family.readme }));
  }
  return copies;
}

// The copies on disk that differ from their source, and any consumer pin a README states outside its generated section.
export function staleCopies(root = ROOT) {
  const errors = [];
  for (const [path, expected] of vocabularyCopies(root)) {
    if (readFileSync(resolve(root, path), "utf8") !== expected) errors.push(`${path} is a stale copy; run \`just vocab-sync\` and review the change`);
  }
  const pinned = loadVocabularyConsumers(root).consumers.flatMap((consumer) => consumer.pins.map((pin) => pin.commit));
  for (const family of VENDORED_VOCABULARIES) {
    const readme = readFileSync(resolve(root, family.readme), "utf8");
    const { begin, end } = extractGeneratedSection(readme, BEGIN_PINS, END_PINS);
    for (const [commit] of `${readme.slice(0, begin)}${readme.slice(end)}`.matchAll(/\b[a-f0-9]{7,40}\b/g)) {
      if (pinned.some((pin) => pin.startsWith(commit))) errors.push(`${family.readme} names consumer-pinned Design commit ${commit} outside the generated promotion record; state pins only there`);
    }
  }
  return errors;
}

function run() {
  const copies = vocabularyCopies();
  // A new fixture is listed before it is tracked, so the recipe does not depend on `git add` having run.
  const contractFiles = VENDORED_VOCABULARIES.flatMap((family) => listContractFiles(ROOT, family).map((file) => `${family.directory}/${file}`));
  copies.set(REQUIRED_LIST, `${syncedRequiredList(ROOT, contractFiles).join("\n")}\n`);
  const written = [...copies].filter(([path, text]) => readFileSync(resolve(ROOT, path), "utf8") !== text);
  for (const [path, text] of written) writeFileSync(resolve(ROOT, path), text, "utf8");
  console.log(written.length === 0 ? `All ${copies.size} generated copies are current.` : `Rewrote ${written.length} of ${copies.size} generated copies:\n- ${written.map(([path]) => path).join("\n- ")}`);
  for (const family of VENDORED_VOCABULARIES.filter((candidate) => copies.has(contractManifestPath(candidate)))) {
    const contract = contractManifestPath(family);
    if (written.some(([path]) => path === contract)) console.log(`The ${family.name} contract is now ${sha256(copies.get(contract))}: add its CHANGELOG.md line, naming who must re-vendor.`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) runGate(run);
