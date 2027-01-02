// SPDX-License-Identifier: MIT

import { posix } from "node:path";

import { mapFixtureInput } from "./media-mapper.mjs";

const REQUIRED_REPOSITORY_FIELDS = [
  "commercial_license_available",
  "description",
  "destination_visibility",
  "homepage",
  "languages",
  "license",
  "name",
  "publication_status",
  "relationships",
  "release_units",
  "responsibilities",
  "topics",
  "url",
];
const EXPECTED_REPOSITORIES = [
  ".github",
  "analytics-engine",
  "automation",
  "catalog-api",
  "database-schema",
  "deployment",
  "design",
  "discogs-graph-enricher",
  "discogs-ingestion",
  "discogs-sql-loader",
  "graph-explorer",
  "groovemap-music.github.io",
  "infra",
  "mcp-server",
  "musicbrainz-graph-enricher",
  "musicbrainz-ingestion",
  "musicbrainz-sql-loader",
  "operations-console",
  "operations-toolkit",
  "planning-archive",
  "postgres",
  "python-libraries",
];
const PRIVATE_REPOSITORIES = new Set(["infra", "planning-archive"]);
export const EXPECTED_REPOSITORY_COUNT = EXPECTED_REPOSITORIES.length;
// Current-state documents whose prose states how many repositories the catalog holds. Dated audits
// and sealed verification records describe the catalog as it stood then and are not listed here.
export const REPOSITORY_COUNT_DOCUMENTS = ["README.md", "PUBLICATION.md", "catalog/README.md"];
const EXPOSURE_PATTERNS = [
  ["host-local-path", /(?:\/Users\/|\/var\/folders\/|[A-Z]:\\Users\\)/],
  ["private-ip-url", /https?:\/\/(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/],
  ["private-hostname", /https?:\/\/[^\s)>]*(?:\.internal|\.corp|\.lan|\.local)(?::\d+)?/i],
  ["private-key", new RegExp(["-----BEGIN", "(?:[A-Z ]+ )?PRIVATE", "KEY-----"].join(" "))],
  ["github-token", /\b(?:ghp|github_pat)_[A-Za-z0-9_]{12,}\b/],
  ["private-planning-path", /(?:\.planning\/|docs\/superpowers\/)/i],
  ["encrypted-operations", /(?:sops\.yaml|age1[ac-hj-np-z02-9]{20,})/i],
];

export function sorted(values) {
  return [...values].sort((left, right) => left.localeCompare(right));
}

function sameValues(left, right) {
  return JSON.stringify(sorted(left)) === JSON.stringify(sorted(right));
}

export function extractLinks(markdown) {
  return [...markdown.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)].map((match) => match[1]);
}

export function validateActionReference(reference) {
  if (reference.startsWith("./")) return null;
  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_./-]+)?@[a-f0-9]{40}$/.test(reference)
    ? null
    : `external action reference is not pinned to a full commit: ${reference}`;
}

const AUTOMATION_WORKFLOW = "groovemap-music/automation/.github/workflows/reusable-ci.yml";

// The automation pin must read `@<full 40-char sha> # vX.Y.Z`, the form Dependabot moves.
// Returns null when valid, otherwise a message.
export function validateAutomationPin(line) {
  const match = /^\s*(?:-\s+)?uses:\s+(\S+)(?:\s+#\s*(\S.*?))?\s*$/.exec(line);
  if (!match) return "CI must contain a uses: line for the automation workflow";
  const [, reference, comment] = match;
  const at = reference.indexOf("@");
  if (reference.slice(0, at) !== AUTOMATION_WORKFLOW) return `CI must call ${AUTOMATION_WORKFLOW}`;
  if (!/^[a-f0-9]{40}$/.test(reference.slice(at + 1))) return "CI must pin the automation workflow to a full 40-character commit";
  if (!/^v\d+\.\d+\.\d+$/.test(comment ?? "")) return "CI automation pin must carry a release comment such as '# v0.1.0'";
  return null;
}

export function findExposureIssues(content) {
  return EXPOSURE_PATTERNS.filter(([, pattern]) => pattern.test(content)).map(([name]) => name);
}

export function validateTelemetryDecision(markdown) {
  const errors = [];
  const historicalDefault = "OTEL_METRIC_EXPORT_INTERVAL (default 15000 ms)";
  const amendmentHeading = "## Amendment: current metric export interval default (2026-09-12)";
  const amendmentStart = markdown.indexOf(amendmentHeading);
  const appendixStart = markdown.indexOf("## Appendix: GrooveMap OpenTelemetry metrics conventions");
  if (!markdown.includes(historicalDefault)) errors.push("ADR 0006 must preserve the original 15000 ms appendix text");
  if (amendmentStart < 0) errors.push("ADR 0006 must identify the current metric export interval amendment");
  if (amendmentStart >= 0 && appendixStart >= 0 && amendmentStart > appendixStart) {
    errors.push("ADR 0006 must distinguish the current amendment from its historical appendix");
  }
  const amendment = amendmentStart >= 0 && appendixStart > amendmentStart
    ? markdown.slice(amendmentStart, appendixStart)
    : "";
  if (!amendment.includes("`OTEL_METRIC_EXPORT_INTERVAL` to `60000` ms")) {
    errors.push("ADR 0006 must record 60000 ms as the current metric export interval default");
  }
  if (!/unless an operator explicitly sets the environment\s+variable/.test(amendment)) {
    errors.push("ADR 0006 must preserve the operator override for OTEL_METRIC_EXPORT_INTERVAL");
  }
  return errors;
}

export function validateCatalogContract(schema) {
  const errors = [];
  const repositorySchema = schema?.$defs?.repository;
  const schemaFields = Object.keys(repositorySchema?.properties ?? {});
  if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema") errors.push("schema must use JSON Schema 2020-12");
  if (schema["x-license"] !== "MIT") errors.push("schema must declare MIT license metadata");
  if (schema.additionalProperties !== false || repositorySchema?.additionalProperties !== false) {
    errors.push("catalog and repository objects must reject undeclared fields");
  }
  if (!sameValues(schemaFields, REQUIRED_REPOSITORY_FIELDS)) errors.push("schema field allowlist differs from the public catalog contract");
  if (!sameValues(repositorySchema?.required ?? [], REQUIRED_REPOSITORY_FIELDS)) errors.push("every public repository field must be explicit");
  return errors;
}

export function validateCanonicalCatalog(catalog) {
  const errors = [];
  const repositories = catalog?.repositories ?? [];
  const names = repositories.map((repository) => repository.name);
  if (!sameValues(names, EXPECTED_REPOSITORIES)) errors.push(`catalog must contain the exact ${EXPECTED_REPOSITORIES.length}-repository organization set`);
  if (JSON.stringify(names) !== JSON.stringify(sorted(names))) errors.push("catalog repositories must be sorted by name");
  if (new Set(names).size !== names.length) errors.push("catalog repository names must be unique");
  for (const repository of repositories) {
    const expectedPublicationState = PRIVATE_REPOSITORIES.has(repository.name) ? "private" : "public";
    if (repository.destination_visibility !== expectedPublicationState || repository.publication_status !== expectedPublicationState) {
      errors.push(`${repository.name} must record its current ${expectedPublicationState} publication state`);
    }
    const relationshipTargets = repository.relationships.map((relationship) => relationship.repository);
    if (relationshipTargets.some((target) => !EXPECTED_REPOSITORIES.includes(target))) {
      errors.push(`${repository.name} has a relationship to an unknown repository`);
    }
    if (new Set(relationshipTargets.map((target, index) => `${target}:${repository.relationships[index].kind}`)).size !== repository.relationships.length) {
      errors.push(`${repository.name} has a duplicate relationship`);
    }
  }

  const relationshipsFor = (name) => repositories.find((repository) => repository.name === name)?.relationships ?? [];
  const hasRelationship = (name, target, kind) =>
    relationshipsFor(name).some((relationship) => relationship.repository === target && relationship.kind === kind);
  const sourceConsumers = {
    "discogs-ingestion": ["discogs-graph-enricher", "discogs-sql-loader"],
    "musicbrainz-ingestion": ["musicbrainz-graph-enricher", "musicbrainz-sql-loader"],
  };
  for (const [producer, otherProducer] of [
    ["discogs-ingestion", "musicbrainz-ingestion"],
    ["musicbrainz-ingestion", "discogs-ingestion"],
  ]) {
    if (relationshipsFor(producer).some((relationship) => relationship.repository === otherProducer)) {
      errors.push(`${producer} must remain independent of ${otherProducer}`);
    }
  }
  for (const [producer, consumers] of Object.entries(sourceConsumers)) {
    if (!hasRelationship(producer, "deployment", "deployed-by")) errors.push(`${producer} must be deployed by deployment`);
    for (const consumer of consumers) {
      if (!hasRelationship(producer, consumer, "publishes-events-to")) errors.push(`${producer} must publish events to ${consumer}`);
      if (!hasRelationship(consumer, producer, "consumes-events-from")) errors.push(`${consumer} must consume events from ${producer}`);
    }
  }
  for (const [consumer, otherProducer] of [
    ["discogs-graph-enricher", "musicbrainz-ingestion"],
    ["discogs-sql-loader", "musicbrainz-ingestion"],
    ["musicbrainz-graph-enricher", "discogs-ingestion"],
    ["musicbrainz-sql-loader", "discogs-ingestion"],
  ]) {
    if (hasRelationship(consumer, otherProducer, "consumes-events-from")) errors.push(`${consumer} must not consume events from ${otherProducer}`);
  }
  for (const composer of ["catalog-api", "operations-console", "operations-toolkit"]) {
    for (const producer of Object.keys(sourceConsumers)) {
      if (!hasRelationship(composer, producer, "composes-contract-from")) errors.push(`${composer} must compose the contract from ${producer}`);
    }
  }
  const mcpServer = repositories.find((repository) => repository.name === "mcp-server");
  if (typeof mcpServer?.description !== "string" || !mcpServer.description.startsWith("Client-run ")) {
    errors.push("mcp-server must be described as client-run");
  }
  if (hasRelationship("mcp-server", "deployment", "deployed-by")) {
    errors.push("mcp-server is client-run and must not be catalogued as deployed by deployment");
  }
  return errors;
}

// The catalog edge from a repository that vendors a Design vocabulary, and the edge Design records back.
export const VENDORS_VOCABULARY_EDGE = "vendors-vocabulary-from";
export const PROVIDES_VOCABULARY_EDGE = "provides-vocabulary-to";

// A backticked list of repository names: `a`, `b`, and `c` (a line break may fall between any two words).
const REPOSITORY_LIST = String.raw`((?:\x60[^\x60\n]+\x60(?:,?\s+and\s+|,\s+)?)+)`;
const VENDORING_STATEMENTS = [
  ["vendoring rule", new RegExp(String.raw`vendored verbatim, byte for byte, into\s+(?:every repository [^\x60.]*?, beginning with\s+)?${REPOSITORY_LIST}`)],
  ["promotion record", new RegExp(String.raw`The source records? in\s+${REPOSITORY_LIST}`)],
];

function backtickedNames(list) {
  return [...list.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
}

// The repositories a vocabulary README says vendor it: its vendoring rule and its promotion record must name the
// same set. Returns { consumers, errors }.
export function readmeVocabularyConsumers(markdown, source) {
  const errors = [];
  const statements = VENDORING_STATEMENTS.map(([label, pattern]) => {
    const match = pattern.exec(markdown);
    if (!match) errors.push(`${source}: the ${label} names no vendoring repository the check can read`);
    return [label, match ? sorted(backtickedNames(match[1])) : null];
  });
  const [[, rule], [, record]] = statements;
  if (rule && record && !sameValues(rule, record)) {
    errors.push(`${source}: the vendoring rule names ${rule.join(", ")} but the promotion record names ${record.join(", ")}`);
  }
  return { consumers: sorted(new Set([...(rule ?? []), ...(record ?? [])])), errors };
}

// The "Vendored by" column of the CHANGELOG.md contract index, keyed by contract name.
export function changelogVocabularyConsumers(markdown) {
  const consumers = {};
  for (const match of markdown.matchAll(/^\| `([a-z0-9-]+)` \| \[[^\]]*\]\([^)]*\) \| ([^|\n]*) \|$/gm)) {
    consumers[match[1]] = sorted(backtickedNames(match[2]));
  }
  return consumers;
}

// Every repository a vocabulary README names as vendoring it must carry a vendors-vocabulary-from edge to design,
// and design a provides-vocabulary-to edge back; an edge no README backs is stale. `readmes` maps each vendored
// family name to { source, markdown }. `changelog`, when given, is CHANGELOG.md, whose contract index must agree.
export function validateVocabularyConsumerEdges(catalog, readmes, changelog) {
  const errors = [];
  const repositories = catalog?.repositories ?? [];
  const names = new Set(repositories.map((repository) => repository.name));
  const consumersByFamily = {};
  for (const [family, { source, markdown }] of Object.entries(readmes)) {
    const result = readmeVocabularyConsumers(markdown, source);
    errors.push(...result.errors);
    consumersByFamily[family] = result.consumers;
  }
  if (changelog !== undefined) {
    const index = changelogVocabularyConsumers(changelog);
    for (const [family, consumers] of Object.entries(consumersByFamily)) {
      if (!(family in index)) errors.push(`CHANGELOG.md: the contract index has no row for ${family}`);
      else if (!sameValues(index[family], consumers)) {
        errors.push(`CHANGELOG.md: the ${family} contract index names ${index[family].join(", ")} but ${readmes[family].source} names ${consumers.join(", ")}`);
      }
    }
  }
  const consumers = new Set(Object.values(consumersByFamily).flat());
  const relationshipsOf = (name) => repositories.find((repository) => repository.name === name)?.relationships ?? [];
  const hasEdge = (from, to, kind) => relationshipsOf(from).some((relationship) => relationship.repository === to && relationship.kind === kind);
  for (const consumer of sorted(consumers)) {
    const vendored = Object.keys(consumersByFamily).filter((family) => consumersByFamily[family].includes(consumer));
    const families = `the ${vendored.join(", ")} ${vendored.length === 1 ? "vocabulary" : "vocabularies"}`;
    if (!names.has(consumer)) {
      errors.push(`${families} README names ${consumer} as vendoring it, but the catalog has no such repository`);
      continue;
    }
    if (!hasEdge(consumer, "design", VENDORS_VOCABULARY_EDGE)) {
      errors.push(`${consumer} vendors ${families} but has no ${VENDORS_VOCABULARY_EDGE} design relationship`);
    }
    if (!hasEdge("design", consumer, PROVIDES_VOCABULARY_EDGE)) {
      errors.push(`design has no ${PROVIDES_VOCABULARY_EDGE} ${consumer} relationship, though ${consumer} vendors ${families}`);
    }
  }
  for (const repository of repositories) {
    for (const relationship of repository.relationships ?? []) {
      if (relationship.kind === VENDORS_VOCABULARY_EDGE && (relationship.repository !== "design" || !consumers.has(repository.name))) {
        errors.push(`${repository.name} has a ${VENDORS_VOCABULARY_EDGE} ${relationship.repository} relationship that no Design vocabulary README backs`);
      }
      if (relationship.kind === PROVIDES_VOCABULARY_EDGE && (repository.name !== "design" || !consumers.has(relationship.repository))) {
        errors.push(`${repository.name} has a ${PROVIDES_VOCABULARY_EDGE} ${relationship.repository} relationship that no Design vocabulary README backs`);
      }
    }
  }
  return errors;
}

// The catalog language each tracked file is written in, by extension (or by name for extensionless files). A
// template is written in the language it renders (banner.svg.tmpl is SVG). Files that are not written in a
// language (binary assets, digest lists, lockfiles, licence and notice text, ignore rules) map to null. A file
// type in neither table fails the check, so a new type cannot be added without deciding what it is.
const LANGUAGE_BY_EXTENSION = {
  ".css": "CSS",
  ".cypher": "Cypher",
  ".html": "HTML",
  ".js": "JavaScript",
  ".json": "JSON",
  ".jsonl": "JSON",
  ".md": "Markdown",
  ".mjs": "JavaScript",
  ".py": "Python",
  ".sh": "Shell",
  ".sql": "SQL",
  ".svg": "SVG",
  ".toml": "TOML",
  ".tsv": "TSV",
  ".webmanifest": "JSON",
  ".xml": "XML",
  ".yaml": "YAML",
  ".yml": "YAML",
};
const LANGUAGE_BY_NAME = { Dockerfile: "Dockerfile", Justfile: "Just" };
const NON_LANGUAGE_EXTENSIONS = new Set([".ico", ".lock", ".png", ".sha256", ".ttf", ".txt"]);
const NON_LANGUAGE_NAMES = new Set([".gitignore", "LICENSE", "NOTICE"]);

// Returns a language name, null for a file written in no language, or undefined for an unclassified file type.
export function trackedFileLanguage(path) {
  const name = path.split("/").pop();
  if (name in LANGUAGE_BY_NAME) return LANGUAGE_BY_NAME[name];
  if (NON_LANGUAGE_NAMES.has(name)) return null;
  const rendered = name.endsWith(".tmpl") ? name.slice(0, -".tmpl".length) : name;
  const dot = rendered.lastIndexOf(".");
  const extension = dot > 0 ? rendered.slice(dot) : "";
  if (extension in LANGUAGE_BY_EXTENSION) return LANGUAGE_BY_EXTENSION[extension];
  if (NON_LANGUAGE_EXTENSIONS.has(extension)) return null;
  return undefined;
}

// The release unit design's catalog entry must list for each taxonomy/<family>/ directory.
export const TAXONOMY_RELEASE_UNITS = {
  "company-roles": "canonical company-role vocabulary",
  events: "canonical event vocabulary",
  identifiers: "canonical identifier vocabulary",
  identity: "canonical identity vocabulary",
  "mb-tag-genre": "MusicBrainz tag-to-genre lookup",
  media: "canonical media taxonomy",
};

// design's own catalog entry must describe this repository: its languages are exactly the languages of its tracked
// files, and its release units name every taxonomy family it publishes. `paths` are tracked paths relative to the
// repository root, with forward slashes. The tag lookup is a release unit, and may be called anything but a draft, only
// while `lookupPublishable` (the `publishable` flag of taxonomy/mb-tag-genre/v1/mb-tag-genre.json) is true.
export function validateDesignCatalogEntry(catalog, paths, lookupPublishable) {
  const errors = [];
  const design = (catalog?.repositories ?? []).find((repository) => repository.name === "design");
  if (!design) return ["catalog has no design entry"];
  const tracked = new Map();
  for (const path of paths) {
    const language = trackedFileLanguage(path);
    if (language === undefined) errors.push(`${path}: no catalog language is decided for this file type; classify it in scripts/validation-policy.mjs`);
    else if (language !== null && !tracked.has(language)) tracked.set(language, path);
  }
  const listed = design.languages ?? [];
  for (const [language, path] of [...tracked].sort(([left], [right]) => left.localeCompare(right))) {
    if (!listed.includes(language)) errors.push(`design's catalog languages omit ${language}, which ${path} is written in`);
  }
  for (const language of listed) {
    if (!tracked.has(language)) errors.push(`design's catalog languages list ${language}, but no tracked file is written in it`);
  }
  if (JSON.stringify(listed) !== JSON.stringify(sorted(listed))) errors.push("design's catalog languages must be sorted");
  const families = new Set(paths.filter((path) => path.startsWith("taxonomy/") && path.split("/").length > 2).map((path) => path.split("/")[1]));
  for (const family of sorted(families)) {
    const unit = TAXONOMY_RELEASE_UNITS[family];
    if (unit === undefined) errors.push(`taxonomy/${family}/ has no design release unit; add it to TAXONOMY_RELEASE_UNITS and the catalog`);
    else if (family === "mb-tag-genre" && !lookupPublishable) {
      if ((design.release_units ?? []).includes(unit)) errors.push(`design's catalog release units list "${unit}", but the lookup has publishable: false; list it once the review makes it publishable`);
    } else if (!(design.release_units ?? []).includes(unit)) errors.push(`design's catalog release units omit "${unit}" (taxonomy/${family}/)`);
  }
  for (const text of [design.description ?? "", ...(design.responsibilities ?? [])]) {
    for (const [phrase, words] of text.matchAll(/\b((?:[\w-]+ ){0,3})(?:tag-to-genre|tag) lookup\b/gi)) {
      const draft = /\bdraft\b/i.test(words);
      if (!lookupPublishable && (!draft || /\b(?:reviewed|published|stable)\b/i.test(words))) errors.push(`design's catalog entry says "${phrase}", but the lookup has publishable: false; call it a draft`);
      if (lookupPublishable && draft) errors.push(`design's catalog entry says "${phrase}", but the lookup has publishable: true`);
    }
  }
  for (const family of Object.keys(TAXONOMY_RELEASE_UNITS)) {
    if (!families.has(family)) errors.push(`TAXONOMY_RELEASE_UNITS names taxonomy/${family}/, which holds no tracked file`);
  }
  return errors;
}

// The SPDX id a LICENSE file grants: its own `SPDX-License-Identifier:` header when present, otherwise the licence
// named by its title text. Returns null when the text is not a licence this check recognises.
export function detectLicenseId(text) {
  const header = /^\s*(?:\/\/|#|\/\*)?\s*SPDX-License-Identifier:\s*([A-Za-z0-9.+-]+)/m.exec(text);
  if (header) return header[1];
  const head = text.slice(0, 600);
  if (/^\s*MIT License\b/i.test(head)) return "MIT";
  if (/GNU AFFERO GENERAL PUBLIC LICENSE/i.test(head) && /Version 3/i.test(head)) return "AGPL-3.0-only";
  if (/Apache License/i.test(head) && /Version 2\.0/i.test(head)) return "Apache-2.0";
  return null;
}

// The repositories ADR 0003 licenses together, and the SPDX id it names, read from the ADR's decision sentence
// ("`a`, `b`, and `c` are licensed under `ID`") so the check follows the ADR, not a copy of it.
export function parseCopyleftRepositories(adrText) {
  const match = /((?:`[a-z0-9._-]+`(?:,\s+and\s+|,\s+|\s+and\s+)?)+)\s+are\s+licensed\s+under\s+`([A-Za-z0-9.+-]+)`/.exec(adrText);
  if (!match) return null;
  return { license: match[2], repositories: [...match[1].matchAll(/`([^`]+)`/g)].map((entry) => entry[1]) };
}

// Catalog licence data must agree with its sources: design's own entry with this repository's LICENSE, and every
// repository ADR 0003 names with the licence the ADR decides plus an available commercial licence.
export function validateCatalogLicenses(catalog, licenseText, adrText) {
  const errors = [];
  const entries = catalog?.repositories ?? [];
  const design = entries.find((repository) => repository.name === "design");
  const actual = detectLicenseId(licenseText);
  if (actual === null) errors.push("LICENSE names no licence the check recognises; add an SPDX-License-Identifier header or extend detectLicenseId");
  else if (!design) errors.push("catalog has no design entry");
  else if (design.license !== actual) errors.push(`design's catalog license is ${design.license}, but its LICENSE grants ${actual}`);
  const decision = parseCopyleftRepositories(adrText);
  if (decision === null) return [...errors, "ADR 0003 names no repositories licensed under an SPDX id; the check cannot read its decision sentence"];
  for (const name of decision.repositories) {
    const repository = entries.find((candidate) => candidate.name === name);
    if (!repository) errors.push(`ADR 0003 licenses ${name}, which the catalog does not list`);
    else {
      if (repository.license !== decision.license) errors.push(`${name}'s catalog license is ${repository.license}, but ADR 0003 decides ${decision.license}`);
      if (repository.commercial_license_available !== true) errors.push(`${name}'s catalog must set commercial_license_available to true (ADR 0003)`);
    }
  }
  return errors;
}

const UNIT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS_WORDS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const COUNT_TOKEN = String.raw`\d+|(?:${TENS_WORDS.join("|")})(?:-(?:${UNIT_WORDS.slice(1, 10).join("|")}))?|${UNIT_WORDS.join("|")}`;
// A count is a standalone number (not the tail of a date such as 2020-12 or a version, and not a
// zero-padded ADR number such as 0001) followed by "public" / "private", by "[organization]
// repository/repositories", or by "are/is public/private". Hyphens and line breaks may separate the
// words: "19-public/2-private", "21-repository", "21\nrepositories".
const REPOSITORY_COUNT_CLAIM = new RegExp(
  String.raw`(?<![\w.-])(?!0\d)(${COUNT_TOKEN})(?:[-\s]+(public|private)\b|[-\s]+(?:organization[-\s]+)?repositor(?:y|ies)\b|\s+(?:are|is)\s+(public|private)\b)`,
  "gi",
);

function parseCount(token) {
  const word = token.toLowerCase();
  if (/^\d+$/.test(word)) return Number(word);
  if (UNIT_WORDS.includes(word)) return UNIT_WORDS.indexOf(word);
  const [tens, unit] = word.split("-");
  return (TENS_WORDS.indexOf(tens) + 2) * 10 + (unit ? UNIT_WORDS.indexOf(unit) : 0);
}

export function findRepositoryCountClaims(markdown) {
  return [...markdown.matchAll(REPOSITORY_COUNT_CLAIM)].map((match) => ({
    line: markdown.slice(0, match.index).split("\n").length,
    text: match[0].replace(/\s+/g, " "),
    kind: (match[2] ?? match[3] ?? "total").toLowerCase(),
    count: parseCount(match[1]),
  }));
}

// Every repository count stated in current-state prose must equal the canonical catalog's count.
export function validateRepositoryCountClaims(markdown, catalog, source) {
  const repositories = catalog?.repositories ?? [];
  const actual = {
    total: repositories.length,
    public: repositories.filter((repository) => repository.publication_status === "public").length,
    private: repositories.filter((repository) => repository.publication_status === "private").length,
  };
  return findRepositoryCountClaims(markdown)
    .filter((claim) => claim.count !== actual[claim.kind])
    .map((claim) => {
      const subject = claim.kind === "total" ? "repositories" : `${claim.kind} repositories`;
      return `${source}:${claim.line}: "${claim.text}" states ${claim.count} ${subject}; the catalog holds ${actual[claim.kind]}`;
    });
}

const ADDITION_FIELDS = ["basis", "evidence_roots", "maintained_mermaid", "name", "reviewed_on", "revision", "tree", "verdict"];

function additionNames(additions) {
  return new Set((additions?.repositories ?? []).map((addition) => addition?.name));
}

export function validateOrganizationVerification(report, catalog, additions = { repositories: [] }) {
  const errors = [];
  const repositories = report?.repositories ?? [];
  const names = repositories.map((repository) => repository.name);
  const added = additionNames(additions);
  // The sealed matrix covers the catalog as it stood on its reviewed date; later additions are recorded separately.
  const catalogNames = (catalog?.repositories ?? []).map((repository) => repository.name).filter((name) => !added.has(name));
  if (report?.schema_version !== 1) errors.push("organization verification must use schema version 1");
  if (report?.reviewed_on !== "2026-09-13") errors.push("organization verification date must remain versioned");
  if (!/^[a-f0-9]{40}$/.test(report?.design_input_revision ?? "")) {
    errors.push("organization verification must retain a full Design input revision");
  }
  if (report?.final_design_validation !== "beadhive-tree-attestation") {
    errors.push("final Design validation must rely on the Beadhive tree attestation");
  }
  if (JSON.stringify(names) !== JSON.stringify(catalogNames)) {
    errors.push("organization verification repository order must match the canonical catalog");
  }
  for (const repository of repositories) {
    if (!/^[a-f0-9]{40}$/.test(repository.revision ?? "")) errors.push(`${repository.name}: reviewed revision must be a full commit`);
    if (repository.verdict !== "pass") errors.push(`${repository.name}: exact-tree verdict must be pass`);
    if (PRIVATE_REPOSITORIES.has(repository.name)) {
      if (JSON.stringify(Object.keys(repository).sort()) !== JSON.stringify(["name", "revision", "verdict"])) {
        errors.push(`${repository.name}: private evidence must remain identity, revision, and verdict only`);
      }
      continue;
    }
    if (!/^[a-f0-9]{40}$/.test(repository.tree ?? "")) {
      errors.push(`${repository.name}: public exact-tree evidence is missing`);
    }
    if (!Number.isInteger(repository.maintained_mermaid) || repository.maintained_mermaid < 0) {
      errors.push(`${repository.name}: maintained Mermaid count is invalid`);
    }
    if (!Array.isArray(repository.evidence_roots) || repository.evidence_roots.length === 0) {
      errors.push(`${repository.name}: evidence roots are missing`);
    }
  }
  const diagrams = report?.diagram_audit ?? {};
  const design = repositories.find((repository) => repository.name === "design");
  if (design?.revision !== report?.design_input_revision) {
    errors.push("organization verification Design row must match its reviewed input revision");
  }
  if (diagrams.renderer !== "@mermaid-js/mermaid-cli@11.12.0") {
    errors.push("organization verification must retain the pinned Mermaid renderer");
  }
  if (diagrams.browser !== "Chrome Headless Shell 152.0.7977.75") {
    errors.push("organization verification must retain the reviewed Chromium build");
  }
  if (diagrams.maintained_mermaid !== 94 || diagrams.excluded_historical_mermaid !== 6 || diagrams.total_mermaid !== 100) {
    errors.push("organization verification must retain the reconciled 94 + 6 Mermaid baseline");
  }
  if (diagrams.maintained_conceptual_ascii !== 0) {
    errors.push("organization verification must not retain maintained conceptual ASCII diagrams");
  }
  const publicMermaid = repositories
    .filter((repository) => !PRIVATE_REPOSITORIES.has(repository.name))
    .reduce((total, repository) => total + (repository.maintained_mermaid ?? 0), 0);
  if (publicMermaid !== 92) errors.push("public repository Mermaid counts differ from the reviewed matrix");
  return errors;
}

export function validateRepositoryAdditions(additions, sealed, catalog) {
  const errors = [];
  if (additions?.schema_version !== 1) errors.push("repository additions must use schema version 1");
  const entries = Array.isArray(additions?.repositories) ? additions.repositories : [];
  const catalogNames = new Set((catalog?.repositories ?? []).map((repository) => repository.name));
  const sealedNames = new Set((sealed?.repositories ?? []).map((repository) => repository.name));
  const sealedDate = sealed?.reviewed_on ?? "";
  const seen = new Set();
  for (const entry of entries) {
    const name = entry?.name;
    const label = name ?? "(unnamed)";
    if (JSON.stringify(Object.keys(entry ?? {}).sort()) !== JSON.stringify(ADDITION_FIELDS)) {
      errors.push(`${label}: addition must carry exactly ${ADDITION_FIELDS.join(", ")}`);
    }
    if (!catalogNames.has(name)) errors.push(`${label}: addition names a repository absent from the catalog`);
    if (seen.has(name)) errors.push(`${label}: addition appears more than once`);
    seen.add(name);
    if (sealedNames.has(name)) errors.push(`${label}: repository is already covered by the sealed matrix and must not get an addition`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry?.reviewed_on ?? "") || !(entry.reviewed_on > sealedDate)) {
      errors.push(`${label}: addition must be reviewed after the sealed matrix (${sealedDate})`);
    }
    if (!/^[a-f0-9]{40}$/.test(entry?.revision ?? "")) errors.push(`${label}: reviewed revision must be a full commit`);
    if (!/^[a-f0-9]{40}$/.test(entry?.tree ?? "")) errors.push(`${label}: exact-tree evidence is missing`);
    if (entry?.verdict !== "pass") errors.push(`${label}: exact-tree verdict must be pass`);
    if (!Number.isInteger(entry?.maintained_mermaid) || entry.maintained_mermaid < 0) {
      errors.push(`${label}: maintained Mermaid count is invalid`);
    }
    if (!Array.isArray(entry?.evidence_roots) || entry.evidence_roots.length === 0) errors.push(`${label}: evidence roots are missing`);
    if (typeof entry?.basis !== "string" || entry.basis.trim() === "") errors.push(`${label}: reviewer basis is missing`);
  }
  for (const name of catalogNames) {
    if (!sealedNames.has(name) && !seen.has(name)) {
      errors.push(`catalog repository ${name} has no reviewed evidence in the sealed matrix or an addition`);
    }
  }
  for (const name of sealedNames) {
    if (!catalogNames.has(name)) errors.push(`sealed matrix repository ${name} is absent from the catalog`);
  }
  return errors;
}

export function validateSharedDeliveryRollout(report) {
  const errors = [];
  const fullRevision = /^[a-f0-9]{40}$/;
  const runtimeRevision = "24704f5fd48d3ef4fff29398585e9924e225b0c5";
  const expectedConsumers = [
    {
      name: "discogs-graph-enricher",
      revision: "705395fd46be625b3171061cfde747175f7f89e2",
      tree: "a63ee882da8edaa45b66adf17b623aa950cbb254",
      delivery_model: "batch",
      shared_imports: ["common.batch", "common.delivery"],
      settlement_authorities: ["common.batch.AsyncBatchEngine"],
    },
    {
      name: "discogs-sql-loader",
      revision: "0f7b5d6ed679cf7233fe6118ab407391928a71c9",
      tree: "afdde4351abae3c6991d75b74a773d8893f744a8",
      delivery_model: "batch-and-single",
      shared_imports: ["common.batch", "common.delivery"],
      settlement_authorities: ["common.batch.AsyncBatchEngine", "common.delivery.run_delivery"],
    },
    {
      name: "musicbrainz-graph-enricher",
      revision: "fa8ad811d8989f1bf87dcffdfe24ecb8a15deb93",
      tree: "f3e9e3fd9434dd73f2c774bcb17ff4e645af0d2b",
      delivery_model: "single-delivery",
      shared_imports: ["common.delivery"],
      settlement_authorities: ["common.delivery.run_delivery"],
    },
    {
      name: "musicbrainz-sql-loader",
      revision: "224bf2809c465d638e5cc4e95e815f2b5be79d90",
      tree: "cc686c7cd0091222e86366ada4851f88d96b30de",
      delivery_model: "single-delivery",
      shared_imports: ["common.delivery"],
      settlement_authorities: ["common.delivery.run_delivery"],
    },
  ];

  if (report?.schema_version !== 1) errors.push("shared-delivery rollout must use schema version 1");
  if (report?.reviewed_on !== "2026-09-14") errors.push("shared-delivery rollout must retain its versioned review date");
  if (report?.verdict !== "pass") errors.push("shared-delivery rollout verdict must be pass");

  const history = report?.historical_baseline ?? {};
  if (history.status !== "preserved") errors.push("the earlier organization-wide verification must remain preserved history");
  for (const [kind, path, digest] of [
    ["machine_record", "verification/organization-wide-v1.json", "7c042ba9d044f3fd582a1dd93e1af9b83d75d6cb5f6a3d8e551d3a022f70e514"],
    ["narrative", "docs/audits/organization-wide-verification-2026-09-13.md", "8a02d82194ac6cfdb69bb010c29a6ef21cb6f801a6a851305198fdf4875bb06b"],
  ]) {
    if (history[kind]?.path !== path || history[kind]?.sha256 !== digest) {
      errors.push(`historical ${kind} identity must remain immutable`);
    }
  }

  const runtime = report?.runtime ?? {};
  if (runtime.name !== "python-libraries") errors.push("shared runtime owner must be python-libraries");
  if (runtime.revision !== runtimeRevision || !fullRevision.test(runtime.revision ?? "")) {
    errors.push("shared runtime must retain the exact full reviewed revision");
  }
  if (runtime.tree !== "c5b96bdeab082057480a26784ad6065497aaae9a" || !fullRevision.test(runtime.tree ?? "")) {
    errors.push("shared runtime must retain the exact reviewed tree");
  }
  if (runtime.just_check !== "pass" || runtime.image_gate !== "not-applicable") {
    errors.push("shared runtime validation evidence is incomplete");
  }
  if (!sameValues(runtime.modules ?? [], ["common.delivery", "common.batch"])) {
    errors.push("shared runtime module inventory is incomplete");
  }
  if (!sameValues(runtime.forbidden_imports ?? [], ["aio-pika", "neo4j", "psycopg", "service-code"])) {
    errors.push("shared runtime forbidden dependency boundary is incomplete");
  }
  if (!Array.isArray(runtime.forbidden_import_findings) || runtime.forbidden_import_findings.length !== 0) {
    errors.push("shared runtime must have no forbidden dependency findings");
  }

  const consumers = report?.consumers ?? [];
  if (JSON.stringify(consumers.map((consumer) => consumer.name)) !== JSON.stringify(expectedConsumers.map((consumer) => consumer.name))) {
    errors.push("shared-delivery consumer order or inventory is incorrect");
  }
  for (const expected of expectedConsumers) {
    const consumer = consumers.find((candidate) => candidate.name === expected.name) ?? {};
    if (consumer.revision !== expected.revision || !fullRevision.test(consumer.revision ?? "")) {
      errors.push(`${expected.name}: exact reviewed revision is missing`);
    }
    if (consumer.tree !== expected.tree || !fullRevision.test(consumer.tree ?? "")) {
      errors.push(`${expected.name}: exact reviewed tree is missing`);
    }
    if (consumer.just_check !== "pass" || consumer.image_gate !== "pass") {
      errors.push(`${expected.name}: check and image evidence must pass`);
    }
    if (consumer.manifest_runtime_revision !== runtimeRevision || consumer.lock_runtime_revision !== runtimeRevision) {
      errors.push(`${expected.name}: manifest and lock must share the immutable runtime revision`);
    }
    if (consumer.delivery_model !== expected.delivery_model) {
      errors.push(`${expected.name}: delivery model is incorrect`);
    }
    if (!sameValues(consumer.shared_imports ?? [], expected.shared_imports)) {
      errors.push(`${expected.name}: shared import boundary is incorrect`);
    }
    if (!sameValues(consumer.settlement_authorities ?? [], expected.settlement_authorities)) {
      errors.push(`${expected.name}: settlement authority is incorrect`);
    }
    if (consumer.independent_broker_settlement_loop !== false) {
      errors.push(`${expected.name}: an independent broker-settlement loop remains`);
    }
    if (!Array.isArray(consumer.evidence_paths) || consumer.evidence_paths.length === 0) {
      errors.push(`${expected.name}: source evidence paths are missing`);
    }
  }

  const boundary = report?.ownership_boundary ?? {};
  if (!Array.isArray(boundary.shared_runtime_owns) || boundary.shared_runtime_owns.length !== 2) {
    errors.push("shared runtime ownership guidance is incomplete");
  }
  if (!Array.isArray(boundary.consumers_own) || boundary.consumers_own.length !== 3) {
    errors.push("service ownership guidance is incomplete");
  }
  if (typeof boundary.fix_one_fix_all !== "string" || !boundary.fix_one_fix_all.includes("common.delivery or common.batch")) {
    errors.push("fix-one-fix-all guidance must name common.delivery and common.batch");
  }
  return errors;
}

export function validateRepowiseDefectRisk(report) {
  const errors = [];
  const fullRevision = /^[a-f0-9]{40}$/;
  const isoTimestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
  const expectedRepositories = [
    {
      name: "python-libraries",
      revision: "24704f5fd48d3ef4fff29398585e9924e225b0c5",
      tree: "c5b96bdeab082057480a26784ad6065497aaae9a",
      pages: 154,
      health: 6.65,
      hotspot: 3.66,
      maxCcn: 28,
      coverage: [24, 2698, 2883, 93.58],
      deadCode: 17,
      riskPercentile: 95.2,
    },
    {
      name: "catalog-api",
      revision: "8eec6ef062584e1ab0b3ea07fa16f32ab18ddbf1",
      tree: "17dd4815f8a29d859503d78c2142c5a7c073a70d",
      pages: 504,
      health: 5.86,
      hotspot: 4.31,
      maxCcn: 41,
      coverage: [52, 4682, 4745, 98.67],
      deadCode: 23,
      riskPercentile: 33.7,
    },
    {
      name: "discogs-graph-enricher",
      revision: "705395fd46be625b3171061cfde747175f7f89e2",
      tree: "a63ee882da8edaa45b66adf17b623aa950cbb254",
      pages: 96,
      health: 5.51,
      hotspot: 2.22,
      maxCcn: 34,
      coverage: [8, 1430, 1507, 94.89],
      deadCode: 4,
      riskPercentile: 86.2,
    },
    {
      name: "discogs-sql-loader",
      revision: "0f7b5d6ed679cf7233fe6118ab407391928a71c9",
      tree: "afdde4351abae3c6991d75b74a773d8893f744a8",
      pages: 74,
      health: 5.37,
      hotspot: 3.69,
      maxCcn: 32,
      coverage: [9, 1079, 1114, 96.86],
      deadCode: 4,
      riskPercentile: 92.8,
    },
    {
      name: "musicbrainz-graph-enricher",
      revision: "fa8ad811d8989f1bf87dcffdfe24ecb8a15deb93",
      tree: "f3e9e3fd9434dd73f2c774bcb17ff4e645af0d2b",
      pages: 66,
      health: 5.13,
      hotspot: 1.9,
      maxCcn: 16,
      coverage: [5, 699, 713, 98.04],
      deadCode: 4,
      riskPercentile: 92.2,
    },
    {
      name: "musicbrainz-sql-loader",
      revision: "224bf2809c465d638e5cc4e95e815f2b5be79d90",
      tree: "cc686c7cd0091222e86366ada4851f88d96b30de",
      pages: 66,
      health: 4.98,
      hotspot: 1.81,
      maxCcn: 28,
      coverage: [5, 764, 801, 95.38],
      deadCode: 5,
      riskPercentile: 92.2,
    },
  ];
  const expectedBeads = [
    "gm-python-libraries-dg-7oi3-3",
    "gm-catalog-api-dg-7oi3-2",
    "gm-python-libraries-0ek",
    "gm-python-libraries-0ek.1",
    "gm-python-libraries-0ek.2",
    "gm-discogs-graph-enricher-9l7",
    "gm-discogs-graph-enricher-9l7.1",
    "gm-discogs-graph-enricher-9l7.2",
    "gm-discogs-graph-enricher-9l7.3",
    "gm-discogs-sql-loader-8gm",
    "gm-discogs-sql-loader-8gm.1",
    "gm-discogs-sql-loader-8gm.2",
    "gm-discogs-sql-loader-8gm.3",
    "gm-musicbrainz-graph-enricher-20q",
    "gm-musicbrainz-graph-enricher-20q.1",
    "gm-musicbrainz-sql-loader-5zt",
    "gm-musicbrainz-sql-loader-5zt.1",
  ];

  if (report?.schema_version !== 1) errors.push("Repowise defect-risk evidence must use schema version 1");
  if (report?.reviewed_on !== "2026-09-14") errors.push("Repowise defect-risk evidence must retain its versioned review date");
  if (!isoTimestamp.test(report?.collected_at_utc ?? "")) errors.push("Repowise evidence collection timestamp is invalid");
  if (report?.verdict !== "pass") errors.push("Repowise defect-risk verdict must be pass");

  const tooling = report?.tooling ?? {};
  if (tooling.name !== "repowise" || tooling.version !== "0.50.0" || tooling.networked_or_llm_analysis !== false) {
    errors.push("Repowise version and deterministic execution boundary must remain explicit");
  }
  const config = tooling.configuration ?? {};
  if (
    config.enable_onboarding !== false
    || config.commit_limit !== 500
    || config.editor_files?.claude_md !== false
    || config.editor_files?.agents_md !== false
    || config.embedder !== "mock"
    || config.docs_enabled !== false
    || config.docs_mode !== "deterministic"
    || config.git_tier !== "full"
  ) {
    errors.push("Repowise configuration differs from the recorded no-editor deterministic index");
  }
  if (
    !tooling.commands?.initialize?.includes("--no-editor-setup")
    || !tooling.commands.initialize.includes("--no-workspace")
    || !tooling.commands.update?.includes("--index-only")
    || !tooling.commands.health?.includes("--scope production")
    || !tooling.commands.dead_code?.includes("--include-zombie-packages")
    || !tooling.commands.removed_symbol_search?.includes("--mode symbol")
  ) {
    errors.push("Repowise command provenance is incomplete");
  }
  if (
    tooling.editor_setup?.initialized_with_no_editor_setup !== true
    || tooling.editor_setup?.retained_generated_editor_files !== false
  ) {
    errors.push("Repowise editor setup must remain disabled and unretained");
  }
  for (const [name, timestamp] of Object.entries(tooling.command_windows ?? {})) {
    if (!isoTimestamp.test(timestamp ?? "")) errors.push(`Repowise command timestamp is invalid: ${name}`);
  }

  const expectedHistory = new Map([
    ["verification/organization-wide-v1.json", "7c042ba9d044f3fd582a1dd93e1af9b83d75d6cb5f6a3d8e551d3a022f70e514"],
    ["docs/audits/organization-wide-verification-2026-09-13.md", "8a02d82194ac6cfdb69bb010c29a6ef21cb6f801a6a851305198fdf4875bb06b"],
    ["verification/shared-delivery-rollout-v1.json", "a88e3b134b6da2bb26dfe1ab4ee6e9849d812e4085193a80a17a63e4fa286ae9"],
    ["docs/audits/shared-delivery-rollout-2026-09-14.md", "34c4124a7528837644113150c2b8ee7a2184d637ba38466d26fa0ea7698251a5"],
  ]);
  const history = new Map((report?.historical_records ?? []).map((record) => [record.path, record.sha256]));
  for (const [path, digest] of expectedHistory) {
    if (history.get(path) !== digest) errors.push(`historical evidence identity changed: ${path}`);
  }

  const scopeNames = report?.scope?.repositories ?? [];
  if (
    report?.scope?.repository_count !== expectedRepositories.length
    || JSON.stringify(scopeNames) !== JSON.stringify(expectedRepositories.map(({ name }) => name))
    || !Array.isArray(report?.scope?.additional_code_repositories_used)
    || report.scope.additional_code_repositories_used.length !== 0
  ) {
    errors.push("Repowise repository scope or additional-repository disclosure is incorrect");
  }
  if (
    report?.comparison_policy?.historical_monorepo_baseline_retained_in_source_bead !== true
    || report?.comparison_policy?.historical_values_imported_into_this_record !== false
    || report?.comparison_policy?.direct_comparison_to_split_repository_averages !== false
    || /7\.17|325\/550/.test(JSON.stringify(report))
  ) {
    errors.push("the old monorepo aggregate must not be imported or compared with split-repository metrics");
  }

  const repositories = report?.repositories ?? [];
  if (JSON.stringify(repositories.map(({ name }) => name)) !== JSON.stringify(expectedRepositories.map(({ name }) => name))) {
    errors.push("Repowise repository order or inventory is incorrect");
  }
  for (const expected of expectedRepositories) {
    const repository = repositories.find(({ name }) => name === expected.name) ?? {};
    if (
      repository.revision !== expected.revision
      || repository.tree !== expected.tree
      || !fullRevision.test(repository.revision ?? "")
      || !fullRevision.test(repository.tree ?? "")
    ) {
      errors.push(`${expected.name}: exact commit or tree evidence is missing`);
    }
    const index = repository.index ?? {};
    if (
      index.status !== "completed"
      || index.last_sync_commit !== expected.revision
      || index.total_pages !== expected.pages
      || index.completed_pages !== expected.pages
      || index.failed_pages !== 0
      || index.update_exit_code !== 0
      || index.update_outcome !== "noop"
      || !Array.isArray(index.degraded)
      || index.degraded.length !== 0
      || !isoTimestamp.test(index.initialized_at_utc ?? "")
      || !isoTimestamp.test(index.completed_at_utc ?? "")
    ) {
      errors.push(`${expected.name}: index completion or freshness evidence is incomplete`);
    }
    const coverage = repository.coverage ?? {};
    if (
      coverage.ingested_commit !== expected.revision
      || coverage.format !== "cobertura"
      || coverage.mapped_files !== expected.coverage[0]
      || coverage.covered_lines !== expected.coverage[1]
      || coverage.total_lines !== expected.coverage[2]
      || coverage.line_coverage_pct !== expected.coverage[3]
      || !isoTimestamp.test(coverage.ingested_at_utc ?? "")
      || coverage.mapped_files !== coverage.exact_files + coverage.resolved_files
      || !Number.isInteger(coverage.unmapped_report_files)
      || coverage.unmapped_report_files < 0
    ) {
      errors.push(`${expected.name}: indexed coverage evidence differs from the captured output`);
    }
    const health = repository.health ?? {};
    if (
      health.scope !== "production"
      || health.counts !== "everything"
      || health.average_health !== expected.health
      || health.hotspot_health !== expected.hotspot
      || health.max_ccn !== expected.maxCcn
      || !Number.isInteger(health.file_count)
      || health.file_count <= 0
      || !Number.isInteger(health.complexity_files_over_ccn_10)
      || !Number.isInteger(health.files_with_duplication)
      || typeof health.max_duplication_pct !== "number"
      || !Number.isInteger(health.biomarkers?.function_hotspot)
      || !Number.isInteger(health.biomarkers?.churn_risk)
      || !Number.isInteger(health.biomarkers?.untested_hotspot)
      || health.biomarkers.untested_hotspot !== (health.untested_hotspots ?? []).length
    ) {
      errors.push(`${expected.name}: health, complexity, clone, churn, or hotspot evidence is incomplete`);
    }
    const deadCode = repository.dead_code ?? {};
    const deadCodeSum = Object.values(deadCode.by_kind ?? {}).reduce((total, value) => total + value, 0);
    if (
      deadCode.total_findings !== expected.deadCode
      || deadCodeSum !== deadCode.total_findings
      || deadCode.resilient_postgresql_pool_matches !== 0
    ) {
      errors.push(`${expected.name}: dead-code evidence is incomplete or inconsistent`);
    }
    const risk = repository.change_risk ?? {};
    if (
      risk.ref !== "HEAD"
      || risk.working_tree !== false
      || risk.risk_percentile !== expected.riskPercentile
      || !Number.isInteger(risk.baseline_sample_size)
      || risk.baseline_sample_size <= 0
      || typeof risk.features?.entropy !== "number"
    ) {
      errors.push(`${expected.name}: current-HEAD defect-risk evidence is incomplete`);
    }
  }

  const removed = report?.removed_surface_attestation ?? {};
  if (
    removed.repository !== "python-libraries"
    || removed.revision !== expectedRepositories[0].revision
    || removed.dead_code_match_count !== 0
    || removed.symbol_search_exact_match !== false
    || removed.symbol_search_indexed_commit !== expectedRepositories[0].revision
    || removed.symbol_search_live_head !== expectedRepositories[0].revision
    || removed.symbol_search_index_behind !== false
    || removed.literal_source_match_count !== 0
    || removed.verdict !== "no-zombie-surface"
  ) {
    errors.push("ResilientPostgreSQLPool index-backed removal evidence is incomplete");
  }

  const reconciliation = report?.repowise_recheck_reconciliation ?? {};
  if (
    reconciliation.source_bead !== "gm-design-dg-7oi3"
    || reconciliation.label_was_attached !== false
    || reconciliation.clear_operation !== "not-applicable"
    || reconciliation.resolution !== "satisfied-by-versioned-evidence-matrix"
    || (reconciliation.observed_replacement_beads ?? []).length !== 2
    || reconciliation.observed_replacement_beads.some(({ labels }) => labels.includes("repowise-recheck"))
  ) {
    errors.push("historical repowise-recheck wording is not reconciled with observed bead labels");
  }

  const matrix = report?.bead_evidence_matrix ?? [];
  if (JSON.stringify(matrix.map(({ id }) => id)) !== JSON.stringify(expectedBeads)) {
    errors.push("affected migration and replacement bead evidence matrix is incomplete");
  }
  for (const row of matrix) {
    if (
      typeof row.title !== "string"
      || row.title.length === 0
      || !scopeNames.includes(row.repository)
      || row.metric_evidence !== `repositories/${row.repository}`
      || typeof row.rationale !== "string"
      || row.rationale.length === 0
    ) {
      errors.push(`${row.id ?? "unknown bead"}: metric evidence mapping is invalid`);
    }
  }
  return errors;
}

export function validateTargetedDefectAudit(report, protocol) {
  const errors = [];
  const fullRevision = /^[a-f0-9]{40}$/;
  const digest = /^[a-f0-9]{64}$/;
  const imageDigest = /^sha256:[a-f0-9]{64}$/;
  const expectedRepositories = [
    ["python-libraries", "24704f5fd48d3ef4fff29398585e9924e225b0c5", "c5b96bdeab082057480a26784ad6065497aaae9a"],
    ["catalog-api", "7e6f21f01cd645f552cdf7ac54ccdecdfb2554df", "3538e664444d5bb9e078155e0d08886c1434d2bb"],
    ["discogs-ingestion", "8df3b3d05b0e4424874e0104c1f45c5d0c674a7b", "91e9cb47c525d9f7b70893a8bc3c8c6bf4f45cdb"],
    ["discogs-graph-enricher", "705395fd46be625b3171061cfde747175f7f89e2", "a63ee882da8edaa45b66adf17b623aa950cbb254"],
    ["discogs-sql-loader", "0f7b5d6ed679cf7233fe6118ab407391928a71c9", "afdde4351abae3c6991d75b74a773d8893f744a8"],
    ["musicbrainz-ingestion", "c649e5defc6e14e2322554bac24363a1ce1f3a57", "b1235fc29c7a0a6824be58c5d63bd1c700ed25f7"],
    ["musicbrainz-graph-enricher", "fa8ad811d8989f1bf87dcffdfe24ecb8a15deb93", "f3e9e3fd9434dd73f2c774bcb17ff4e645af0d2b"],
    ["musicbrainz-sql-loader", "224bf2809c465d638e5cc4e95e815f2b5be79d90", "cc686c7cd0091222e86366ada4851f88d96b30de"],
  ];
  const expectedClasses = new Map([
    ["multi-site-implementation-drift", ["reject-settlement-requeues", "nlq-skips-shared-revocation-state"]],
    ["permissive-mock-blindness", ["malformed-postgresql-query", "malformed-postgresql-parameter", "malformed-neo4j-query", "malformed-neo4j-result-shape"]],
    ["cross-language-contract-drift", ["integer-for-string-identity", "integer-discogs-artist-id-not-normalized", "malformed-started-at", "purge-veto-excludes-exact-boundary"]],
  ]);
  const expectedCommands = [
    "shared-delivery-control", "catalog-validation-control", "discogs-graph-control", "discogs-sql-control",
    "musicbrainz-graph-control", "musicbrainz-sql-control", "discogs-producer-golden", "musicbrainz-producer-golden",
    "source-mutations", "python-contract-validation", "real-database-mutations", "real-database-integration", "released-image-gates",
  ];
  const expectedImages = [
    "discogs-ingestion", "musicbrainz-ingestion", "discogs-graph-enricher", "discogs-sql-loader",
    "musicbrainz-graph-enricher", "musicbrainz-sql-loader",
  ];
  const expectedHistory = new Map([
    ["verification/organization-wide-v1.json", "7c042ba9d044f3fd582a1dd93e1af9b83d75d6cb5f6a3d8e551d3a022f70e514"],
    ["docs/audits/organization-wide-verification-2026-09-13.md", "8a02d82194ac6cfdb69bb010c29a6ef21cb6f801a6a851305198fdf4875bb06b"],
    ["verification/shared-delivery-rollout-v1.json", "a88e3b134b6da2bb26dfe1ab4ee6e9849d812e4085193a80a17a63e4fa286ae9"],
    ["docs/audits/shared-delivery-rollout-2026-09-14.md", "34c4124a7528837644113150c2b8ee7a2184d637ba38466d26fa0ea7698251a5"],
    ["verification/repowise-defect-risk-v1.json", "8ca2ec1cc2ac18690e2f808d21475f291b2add3a96653a9187c03bf5fe7f8f50"],
    ["docs/audits/repowise-defect-risk-2026-09-14.md", "2012f725e69c789f6f3d6300572b19d23244bb3fb210f0b94c0cefb26d862ae7"],
  ]);

  if (report?.schema_version !== 1 || report?.audit_id !== "gm-design-51u.3" || report?.verdict !== "pass") {
    errors.push("targeted defect audit identity, schema, or verdict is invalid");
  }
  if (protocol?.schema_version !== 1 || protocol?.audit_id !== report?.audit_id || protocol?.protocol_state !== "frozen-before-inspection") {
    errors.push("targeted defect audit protocol is not the frozen protocol");
  }
  if (
    report?.protocol?.path !== "verification/targeted-defect-audit-protocol-v1.json"
    || report?.protocol?.sha256 !== "5f848bab412f305387974e9d51d7e00848289b176dd085d04613fcca0d2d6a8b"
    || report?.protocol?.freeze_commit !== "2e92276661e33c9a852542284b3900ea2084911a"
    || report?.protocol?.state !== "frozen-before-inspection"
    || report?.protocol?.frozen_at_utc !== protocol?.frozen_at_utc
  ) {
    errors.push("targeted defect audit protocol identity or freeze evidence changed");
  }

  const repositories = report?.repositories ?? [];
  const protocolRepositories = protocol?.repositories ?? [];
  if (JSON.stringify(repositories.map(({ name }) => name)) !== JSON.stringify(expectedRepositories.map(([name]) => name))) {
    errors.push("targeted defect audit repository order or inventory is incorrect");
  }
  for (const [name, revision, tree] of expectedRepositories) {
    const repository = repositories.find((candidate) => candidate.name === name) ?? {};
    const frozen = protocolRepositories.find((candidate) => candidate.name === name) ?? {};
    if (
      repository.revision !== revision || repository.tree !== tree
      || frozen.revision !== revision || frozen.tree !== tree
      || !fullRevision.test(repository.revision ?? "") || !fullRevision.test(repository.tree ?? "")
    ) {
      errors.push(`${name}: exact frozen commit or tree evidence is missing`);
    }
  }

  const budget = report?.budget ?? {};
  if (
    budget.execution_minutes_allowed !== 150 || budget.execution_minutes_used > 150
    || budget.reviewer_minutes_allowed !== 30 || budget.infrastructure_retries_allowed_per_probe !== 1
    || budget.scope_expanded !== false
    || protocol?.severity?.counting_threshold !== "P2"
    || protocol?.budgets?.execution_minutes !== 150 || protocol?.budgets?.reviewer_minutes !== 30
  ) {
    errors.push("targeted defect audit budget, severity threshold, or scope boundary changed");
  }

  const commands = report?.commands ?? [];
  if (JSON.stringify(commands.map(({ id }) => id)) !== JSON.stringify(expectedCommands)) {
    errors.push("targeted defect audit command inventory is incomplete");
  }
  if (commands.some((command) => command.exit_code !== 0 || typeof command.command !== "string" || !command.command || typeof command.summary !== "string" || !command.summary)) {
    errors.push("targeted defect audit contains a failed or incomplete command record");
  }

  const databases = new Map((report?.database_evidence ?? []).map((item) => [item.engine, item]));
  const postgresql = databases.get("postgresql") ?? {};
  const neo4j = databases.get("neo4j") ?? {};
  if (
    postgresql.image !== "postgres:18-alpine@sha256:d3e1620b530c944afa6e887d22eb899824da68e19c52024bf98f5220c88a65b2"
    || postgresql.loopback_only !== true || postgresql.integration_tests_passed !== 14
    || !sameValues(postgresql.mutation_verdicts ?? [], ["malformed-postgresql-query:killed", "malformed-postgresql-parameter:killed"])
    || neo4j.image !== "neo4j:2026-community@sha256:dbc377fb9cd8fe8dabc19d3041b197d5ca0ef8bae514cea175b8df265e5b7a76"
    || neo4j.loopback_only !== true || neo4j.integration_tests_passed !== 9
    || !sameValues(neo4j.mutation_verdicts ?? [], ["malformed-neo4j-query:killed", "malformed-neo4j-result-shape:killed"])
  ) {
    errors.push("targeted defect audit real-engine evidence is incomplete");
  }

  const images = report?.released_images ?? [];
  if (
    JSON.stringify(images.map(({ repository }) => repository)) !== JSON.stringify(expectedImages)
    || images.some((item) => !imageDigest.test(item.digest ?? "") || typeof item.smoke !== "string" || !item.smoke)
  ) {
    errors.push("targeted defect audit released-image evidence is incomplete");
  }

  const classes = report?.causal_classes ?? [];
  if (JSON.stringify(classes.map(({ name }) => name)) !== JSON.stringify([...expectedClasses.keys()])) {
    errors.push("targeted defect audit causal-class inventory is incorrect");
  }
  for (const [name, mutations] of expectedClasses) {
    const causalClass = classes.find((candidate) => candidate.name === name) ?? {};
    if (
      causalClass.outcome !== "zero-result-class" || causalClass.unique_root_causes !== 0 || causalClass.manifestations !== 0
      || !sameValues(causalClass.protected_mutations ?? [], mutations)
      || (causalClass.multi_site_causes ?? []).length !== 0 || (causalClass.findings ?? []).length !== 0
    ) {
      errors.push(`${name}: zero-result evidence or protected mutations are incomplete`);
    }
  }
  const totals = report?.totals ?? {};
  if (
    totals.unique_root_causes !== 0 || totals.manifestations !== 0 || totals.multi_site_causes !== 0
    || totals.p0 !== 0 || totals.p1 !== 0 || totals.p2 !== 0 || totals.p3 !== 0
    || totals.mutation_survivors !== 0 || totals.zero_result_classes !== 3
  ) {
    errors.push("targeted defect audit totals do not match the zero-finding result");
  }

  const history = new Map((report?.historical_records ?? []).map((record) => [record.path, record.sha256]));
  if (history.size !== expectedHistory.size) errors.push("targeted defect audit historical evidence inventory is incomplete");
  for (const [path, expectedDigest] of expectedHistory) {
    if (history.get(path) !== expectedDigest || !digest.test(history.get(path) ?? "")) {
      errors.push(`targeted defect audit historical evidence identity changed: ${path}`);
    }
  }
  return errors;
}

export function validatePortfolioEffectiveness(report, rollout, repowise, targetedAudit) {
  const errors = [];
  const fullRevision = /^[a-f0-9]{40}$/;
  const expectedSources = new Map([
    ["verification/organization-wide-v1.json", "7c042ba9d044f3fd582a1dd93e1af9b83d75d6cb5f6a3d8e551d3a022f70e514"],
    ["docs/audits/organization-wide-verification-2026-09-13.md", "8a02d82194ac6cfdb69bb010c29a6ef21cb6f801a6a851305198fdf4875bb06b"],
    ["verification/shared-delivery-rollout-v1.json", "a88e3b134b6da2bb26dfe1ab4ee6e9849d812e4085193a80a17a63e4fa286ae9"],
    ["docs/audits/shared-delivery-rollout-2026-09-14.md", "34c4124a7528837644113150c2b8ee7a2184d637ba38466d26fa0ea7698251a5"],
    ["verification/repowise-defect-risk-v1.json", "8ca2ec1cc2ac18690e2f808d21475f291b2add3a96653a9187c03bf5fe7f8f50"],
    ["docs/audits/repowise-defect-risk-2026-09-14.md", "2012f725e69c789f6f3d6300572b19d23244bb3fb210f0b94c0cefb26d862ae7"],
    ["verification/targeted-defect-audit-protocol-v1.json", "5f848bab412f305387974e9d51d7e00848289b176dd085d04613fcca0d2d6a8b"],
    ["verification/targeted-defect-audit-v1.json", "2310402404b43e83b479767e053f450b0eb106e36b7b3e10069e31163d22e5f3"],
    ["docs/audits/targeted-defect-audit-2026-09-14.md", "ac28221946260b9a0b8f5429a2bc091442a5225924a398530b2b39cfbf5aaed4"],
  ]);
  const expectedMolecules = [
    "gm-analytics-engine-fpd", "gm-automation-6ab", "gm-catalog-api-e2w", "gm-database-schema-ot0",
    "gm-deployment-0ak", "gm-design-erl", "gm-discogs-graph-enricher-8ue", "gm-discogs-ingestion-dmu",
    "gm-discogs-sql-loader-4fh", "gm-musicbrainz-graph-enricher-w2y", "gm-musicbrainz-ingestion-hdl",
    "gm-musicbrainz-sql-loader-55p", "gm-operations-console-aho", "gm-operations-toolkit-8im",
    "gm-python-libraries-1hq", "gm-catalog-api-dg-7oi3-2", "gm-python-libraries-dg-7oi3-3",
    "gm-python-libraries-0ek", "gm-discogs-graph-enricher-9l7", "gm-discogs-sql-loader-8gm",
    "gm-musicbrainz-graph-enricher-20q", "gm-musicbrainz-sql-loader-5zt",
  ];
  const expectedSuperseded = [
    "gm-design-dg-7oi3-5", "gm-automation-dg-7oi3-7", "gm-automation-dg-7oi3-8",
    "gm-deployment-dg-7oi3-6", "gm-python-libraries-dg-7oi3-1",
  ];

  if (
    report?.schema_version !== 1 || report?.verdict_id !== "gm-design-51u.4"
    || report?.reviewed_on !== "2026-09-14" || report?.verdict !== "close-portfolio"
    || report?.portfolio_tracker?.id !== "gm-design-dg-7oi3"
    || report?.portfolio_tracker?.focused_remediation_required !== false
  ) {
    errors.push("portfolio effectiveness identity, date, tracker, or close verdict is invalid");
  }

  const sources = new Map((report?.source_records ?? []).map((record) => [record.path, record.sha256]));
  if (sources.size !== expectedSources.size) errors.push("portfolio effectiveness source-record inventory is incomplete");
  for (const [path, digest] of expectedSources) {
    if (sources.get(path) !== digest) errors.push(`portfolio effectiveness source identity changed: ${path}`);
  }

  if (JSON.stringify(report?.effectiveness_revisions ?? []) !== JSON.stringify(targetedAudit?.repositories ?? [])) {
    errors.push("portfolio effectiveness revisions differ from the frozen targeted audit");
  }
  const supportingIndexes = report?.supporting_index_revisions ?? [];
  const repowiseRevisions = (repowise?.repositories ?? []).map(({ name, revision, tree }) => ({ name, revision, tree }));
  if (JSON.stringify(supportingIndexes) !== JSON.stringify(repowiseRevisions)) {
    errors.push("portfolio supporting index revisions differ from the versioned Repowise evidence");
  }
  if ([...(report?.effectiveness_revisions ?? []), ...supportingIndexes].some(({ revision, tree }) => !fullRevision.test(revision ?? "") || !fullRevision.test(tree ?? ""))) {
    errors.push("portfolio effectiveness revisions and trees must be immutable full hashes");
  }

  const raw = report?.raw_findings ?? {};
  const targetedTotals = targetedAudit?.totals ?? {};
  for (const field of ["unique_root_causes", "manifestations", "multi_site_causes", "p0", "p1", "p2", "p3", "mutation_survivors", "zero_result_classes"]) {
    if (raw[field] !== targetedTotals[field]) errors.push(`portfolio raw finding total differs from the targeted audit: ${field}`);
  }
  if ((raw.findings ?? []).length !== 0 || (raw.below_threshold_observations ?? []).length !== 0) {
    errors.push("portfolio raw finding lists must preserve the zero-result audit");
  }

  const normalized = report?.normalized_findings ?? {};
  if (
    normalized.duplicate_mirror_share_pct !== 0 || normalized.duplicate_mirror_share_numerator !== 0
    || normalized.duplicate_mirror_share_denominator !== 0 || normalized.denominator_zero !== true
    || normalized.historical_share_pct_approx !== 40 || normalized.relative_reduction_pct !== 100
    || normalized.threshold_at_most_pct !== 20 || normalized.required_reduction_pct !== 50
    || normalized.result !== "pass"
  ) {
    errors.push("portfolio normalized duplicate threshold evidence is invalid");
  }
  if ((report?.before_after ?? []).length !== 4 || report.before_after.some(({ result }) => result !== "pass")) {
    errors.push("portfolio before/after evidence is incomplete or contains a threshold miss");
  }

  const recurrence = new Map((report?.recurrence_attestations ?? []).map((item) => [item.surface, item.recurrences]));
  for (const surface of ["shared-delivery", "jwt-validation", "resilient-postgresql-pool"]) {
    if (recurrence.get(surface) !== 0) errors.push(`portfolio recurrence remains on ${surface}`);
  }
  if (
    report?.database_boundary_assertion?.concealed_defects !== 0
    || report?.database_boundary_assertion?.real_database_tests_passed !== 23
    || report?.database_boundary_assertion?.real_engine_mutations_killed?.length !== 4
    || report?.database_boundary_assertion?.historical_regression_gate_matrix?.length !== 6
    || report?.database_boundary_assertion?.result !== "pass"
  ) {
    errors.push("portfolio database-boundary assertion is incomplete");
  }
  const rustPython = report?.rust_python_assertion ?? {};
  if (
    rustPython.mismatches !== 0 || rustPython.p0 !== 0 || rustPython.p1 !== 0
    || rustPython.producer_golden_paths_passed !== 2 || rustPython.python_fixture_validations_passed !== 24
    || rustPython.released_image_paths_passed !== 6
    || !sameValues(rustPython.historical_mutations_rejected_before_persistence ?? [], ["integer-for-string-identity", "malformed-started-at"])
    || rustPython.result !== "pass"
  ) {
    errors.push("portfolio Rust-to-Python assertion is incomplete");
  }

  const owner = report?.owner_hive_assertions ?? {};
  if (
    owner.organization_wide_repository_verdicts_passed !== 21
    || owner.shared_runtime_and_consumer_just_checks_passed !== 5
    || owner.shared_runtime_manifest_and_lock_pins_verified !== 8
    || owner.independent_consumer_settlement_loops !== 0
    || owner.database_engine_images_digest_pinned !== 2
    || owner.released_images_content_addressed !== 6 || owner.released_image_gates_passed !== 6
    || owner.released_stack_assertions_passed !== 7
    || owner.released_stack_fixture_image !== "ghcr.io/groovemap-music/discogs-ingestion@sha256:db418bfc97d2d364ac0e64045b492ad8492b500c84f8ce105a04cadd400ee17c"
    || owner.external_action_pin_policy !== "pass" || owner.result !== "pass"
    || rollout?.runtime?.just_check !== "pass" || (rollout?.consumers ?? []).some((consumer) => consumer.just_check !== "pass" || consumer.image_gate !== "pass")
  ) {
    errors.push("portfolio owner-hive check, pin, or released-stack assertion is incomplete");
  }

  const molecules = report?.linked_landed_molecules ?? [];
  const moleculeIds = molecules.map(({ uri }) => uri?.split("/").at(-1));
  if (JSON.stringify(moleculeIds) !== JSON.stringify(expectedMolecules)) {
    errors.push("portfolio linked landed-molecule inventory is incomplete");
  }
  for (const molecule of molecules) {
    if (
      molecule.status !== "closed" || typeof molecule.title !== "string" || !molecule.title
      || !Array.isArray(molecule.landed_commits) || molecule.landed_commits.length === 0
      || molecule.landed_commits.some((commit) => !fullRevision.test(commit))
    ) {
      errors.push(`${molecule.uri ?? "unknown molecule"}: closed state or landed commits are invalid`);
    }
  }

  const superseded = report?.superseded_imports ?? [];
  if (
    JSON.stringify(superseded.map(({ uri }) => uri?.split("/").at(-1))) !== JSON.stringify(expectedSuperseded)
    || superseded.some((item) => item.status !== "closed" || typeof item.resolution !== "string" || !item.resolution)
  ) {
    errors.push("portfolio superseded imported scope is not fully reconciled");
  }
  const descopes = report?.explicit_descopes ?? [];
  if (
    descopes.length !== 5
    || descopes[0]?.uri !== "bead://github/groovemap-music/deployment/gm-deployment-dg-64dn"
    || descopes[0]?.status !== "in_progress"
    || descopes.some(({ reason }) => typeof reason !== "string" || !reason)
  ) {
    errors.push("portfolio explicit descopes are incomplete");
  }
  const closure = report?.scope_closure ?? {};
  if (
    closure.closed_landed_molecules !== 22 || closure.closed_superseded_imports !== 5
    || (closure.open_scoped_remediation ?? []).length !== 0 || closure.explicit_descopes !== 5
    || closure.all_scoped_work_closed_or_descoped !== true
  ) {
    errors.push("portfolio scope closure is incomplete");
  }

  const thresholds = Object.values(report?.thresholds ?? {});
  if (thresholds.length !== 10 || thresholds.some((value) => value !== "pass")) {
    errors.push("portfolio has a missing or failed effectiveness threshold");
  }
  const methodology = report?.methodology ?? {};
  if (
    typeof methodology.primary_evidence !== "string" || !methodology.primary_evidence.includes("targeted audit")
    || typeof methodology.supporting_evidence !== "string" || !methodology.supporting_evidence.includes("does not determine the verdict")
    || typeof methodology.zero_denominator_rule !== "string" || !methodology.zero_denominator_rule.includes("0 percent")
    || typeof methodology.comparison_rule !== "string" || !methodology.comparison_rule.includes("do not infer")
  ) {
    errors.push("portfolio methodology does not preserve primary/supporting evidence and comparison limits");
  }
  if (!Array.isArray(report?.limitations) || report.limitations.length !== 5) {
    errors.push("portfolio limitations are incomplete");
  }
  return errors;
}
export function validateFixtureSet(taxonomy, fixtures) {
  const errors = [];
  const names = new Set();
  for (const fixture of fixtures) {
    for (const field of ["name", "provider", "description", "input", "expected"]) {
      if (!(field in fixture)) errors.push(`fixture ${fixture.name ?? "?"} is missing ${field}`);
    }
    if (names.has(fixture.name)) errors.push(`duplicate fixture name ${fixture.name}`);
    names.add(fixture.name);
    let actual;
    try {
      actual = mapFixtureInput(taxonomy, fixture);
    } catch (error) {
      errors.push(`fixture ${fixture.name}: ${error.message}`);
      continue;
    }
    if (JSON.stringify(actual) !== JSON.stringify(fixture.expected)) errors.push(`fixture ${fixture.name} expected output differs from the reference mapper`);
  }
  for (const required of ["discogs-7-inch-45-single", "discogs-2xlp-gatefold-reissue", "discogs-hybrid-sacd", "discogs-box-set-cd-and-vinyl", "discogs-file-flac", "discogs-unknown-format", "musicbrainz-12-inch-vinyl", "musicbrainz-digital-media", "musicbrainz-other-medium"]) {
    if (!names.has(required)) errors.push(`required conformance fixture is missing: ${required}`);
  }
  return errors;
}

const IDENTITY_ENTITY_KINDS = ["release", "master", "artist", "label", "artifact", "owned_copy", "collection_snapshot", "observation"];
const IDENTITY_NATIVE_TABLES = {
  release: "catalog_items",
  master: "catalog_items",
  artist: "catalog_items",
  label: "catalog_items",
  artifact: "artifacts",
  owned_copy: "owned_copies",
  collection_snapshot: "collection_snapshots",
  observation: "observations",
};
const IDENTITY_USER_CREATABLE = new Set(["artifact", "owned_copy", "collection_snapshot", "observation"]);
const IDENTITY_PROVIDERS = ["discogs", "musicbrainz", "wikidata", "barcode", "catalog_number", "isrc", "matrix"];
const IDENTITY_SOURCES = ["catalog", "user", "inference"];
const ALIAS_COLUMNS = ["provider", "external_id", "entity_kind", "native_id", "valid_from", "valid_to", "confidence", "source", "asserted_at"];
const ALIAS_UNIQUE_ON = ["provider", "entity_kind", "external_id"];

// ADR 0010 closes the naming rule, not the set of event types: adding a surface or a type is additive within version 1.
// The set is declared once, in taxonomy/events/v1/event-types.json, and every rule below is derived from it. The
// reviewed copy that makes a rename or a removal visible is the golden table in scripts/vocabulary-golden.test.mjs.
const EVENT_NOUNS_OF_RECORD = ["query", "result_impression"];
const CONSENT_PURPOSES = ["product_analytics", "model_training"];
const EVENT_ENVELOPE_COLUMNS = [
  "event_id",
  "event_type",
  "schema_version",
  "subject_id",
  "session_id",
  "occurred_at",
  "recorded_at",
  "producer",
  "consent_purposes",
  "model_version",
  "feature_version",
  "idempotency_key",
  "payload",
];
const IMPRESSION_COLUMNS = [
  "impression_id",
  "subject_id",
  "surface",
  "policy_id",
  "candidate_set_id",
  "position",
  "item_id",
  "score",
  "propensity",
  "request_id",
  "occurred_at",
];
const REQUIRED_EVENT_REJECTIONS = [
  "unknown-event-type",
  "missing-consent-purposes",
  "impression-missing-policy-id",
  "impression-missing-candidate-set-id",
];

function sameSequence(actual, expected) {
  return JSON.stringify(actual ?? null) === JSON.stringify(expected);
}

export function validateIdentityVocabulary(vocabulary) {
  const errors = [];
  if (vocabulary?.vocabulary_version !== "1") errors.push("the identity vocabulary must declare vocabulary_version 1");
  if (vocabulary?.license !== "MIT") errors.push("the identity vocabulary must declare MIT license metadata");
  if (vocabulary?.native_id_format !== "uuid_v7") errors.push("native identifiers must be UUID version 7");

  const kinds = vocabulary?.entity_kinds ?? [];
  if (!sameSequence(kinds.map((kind) => kind.id), IDENTITY_ENTITY_KINDS)) {
    errors.push("entity kinds must be the closed ADR 0009 set in declaration order");
  }
  for (const kind of kinds) {
    const table = IDENTITY_NATIVE_TABLES[kind.id];
    if (table === undefined) continue;
    if (kind.native_table !== table) errors.push(`entity kind ${kind.id} must live in ${table}`);
    if (kind.user_creatable !== IDENTITY_USER_CREATABLE.has(kind.id)) {
      errors.push(`entity kind ${kind.id} misstates whether a user can create it`);
    }
  }

  const providers = vocabulary?.providers ?? [];
  if (!sameSequence(providers.map((provider) => provider.id), IDENTITY_PROVIDERS)) {
    errors.push("providers must be the closed ADR 0009 set in declaration order");
  }
  for (const provider of providers) {
    if (!["catalog", "identifier"].includes(provider.kind)) errors.push(`provider ${provider.id} must be a catalog or an identifier namespace`);
  }
  if (!sameSequence((vocabulary?.sources ?? []).map((source) => source.id), IDENTITY_SOURCES)) {
    errors.push("alias sources must be the closed catalog, user, and inference set in declaration order");
  }

  const aliases = vocabulary?.provider_aliases ?? {};
  if (!sameSequence(aliases.columns, ALIAS_COLUMNS)) errors.push("the alias table must declare every ADR 0009 column in order");
  if (!sameSequence(aliases.unique_on, ALIAS_UNIQUE_ON)) errors.push("alias uniqueness must be on (provider, entity_kind, external_id)");
  if (aliases.unique_scope !== "currently_valid_row") errors.push("alias uniqueness must apply to the currently valid row");
  for (const column of aliases.required ?? []) {
    if (!(aliases.columns ?? []).includes(column)) errors.push(`alias requires an undeclared column: ${column}`);
  }
  if ((aliases.required ?? []).includes("valid_to")) errors.push("an open alias interval must leave valid_to unset");
  return errors;
}

function openObjectSchemas(node, path) {
  if (Array.isArray(node)) return node.flatMap((item, index) => openObjectSchemas(item, `${path}/${index}`));
  if (!node || typeof node !== "object") return [];
  const types = [node.type].flat();
  const isObject = types.includes("object") || ["properties", "patternProperties", "additionalProperties"].some((key) => Object.hasOwn(node, key));
  const own = isObject && node.additionalProperties !== false ? [[path, node]] : [];
  return [...own, ...Object.entries(node).flatMap(([key, value]) => openObjectSchemas(value, `${path}/${key}`))];
}

export function validateEventVocabulary(vocabulary) {
  const errors = [];
  if (vocabulary?.vocabulary_version !== "1") errors.push("the event-type vocabulary must declare vocabulary_version 1");
  if (vocabulary?.license !== "MIT") errors.push("the event-type vocabulary must declare MIT license metadata");
  if (!sameSequence(vocabulary?.consent_purposes, CONSENT_PURPOSES)) errors.push("consent purposes must be product_analytics and model_training");

  const rule = vocabulary?.naming_rule ?? {};
  if (rule.form !== "<surface>.<past-tense verb>") errors.push("the naming rule must remain <surface>.<past-tense verb>");
  if (rule.regular_past_tense_suffix !== "ed") errors.push("the regular past-tense suffix must remain ed");
  if (!sameSequence(rule.nouns_of_record, EVENT_NOUNS_OF_RECORD)) {
    errors.push("the two version 1 nouns of record are closed and cannot grow: query and result_impression");
  }

  const surfaces = (vocabulary?.surfaces ?? []).map((surface) => surface.id);
  const types = vocabulary?.event_types ?? [];
  for (const [kind, ids] of [["surface", surfaces], ["event type", types.map((type) => type.id)]]) {
    for (const id of new Set(ids.filter((value, index) => ids.indexOf(value) !== index))) errors.push(`${kind} ${id} is declared more than once`);
  }
  // Types are grouped by surface, in the order the surfaces are declared, so a new type goes after the other types of
  // its surface and the envelope enumeration that mirrors this order reads the same way.
  const surfaceOrder = types.map((type) => surfaces.indexOf(type.surface)).filter((index) => index >= 0);
  if (surfaceOrder.some((index, position) => position > 0 && index < surfaceOrder[position - 1])) {
    errors.push("event types must be grouped by surface in the order the surfaces are declared");
  }
  const irregular = new Set(rule.irregular_past_tense ?? []);
  const nouns = new Set(rule.nouns_of_record ?? []);
  const usedIrregular = new Set();
  const definitions = vocabulary?.$defs ?? {};
  for (const type of types) {
    if (type.id !== `${type.surface}.${type.verb}`) errors.push(`event type ${type.id} must be <surface>.<verb>`);
    if (!surfaces.includes(type.surface)) errors.push(`event type ${type.id} names an undeclared surface: ${type.surface}`);
    const head = String(type.verb ?? "").split("_").pop();
    if (nouns.has(type.verb)) {
      // A version 1 carry-over that names the record rather than the act.
    } else if (irregular.has(head)) {
      usedIrregular.add(head);
    } else if (!head.endsWith("ed")) {
      errors.push(`event type ${type.id} does not name something that happened in the past tense`);
    }
    const reference = String(type.payload_schema ?? "");
    const name = reference.startsWith("#/$defs/") ? reference.slice("#/$defs/".length) : "";
    if (!Object.hasOwn(definitions, name)) errors.push(`event type ${type.id} names a payload schema that is not defined: ${reference}`);
    if (!Number.isInteger(type.schema_version) || type.schema_version < 1) errors.push(`event type ${type.id} must carry a payload schema version`);
  }
  // Every object a payload schema declares is closed: an undeclared field is rejected on the wire, so loosening one
  // is a contract change, not an edit that validates.
  for (const [path, schema] of openObjectSchemas(definitions, "#/$defs")) {
    errors.push(`${path} must declare additionalProperties: false (found ${JSON.stringify(schema.additionalProperties ?? null)})`);
  }
  for (const word of irregular) {
    if (!usedIrregular.has(word)) errors.push(`the naming rule declares an unused irregular past tense: ${word}`);
  }
  for (const surface of surfaces) {
    if (!types.some((type) => type.surface === surface)) errors.push(`surface ${surface} carries no event type`);
  }
  return errors;
}

export function validateEventEnvelopeContract(envelope, impression, vocabulary) {
  const errors = [];
  for (const [name, schema, columns] of [["event envelope", envelope, EVENT_ENVELOPE_COLUMNS], ["impression", impression, IMPRESSION_COLUMNS]]) {
    if (schema?.$schema !== "https://json-schema.org/draft/2020-12/schema") errors.push(`the ${name} schema must use JSON Schema 2020-12`);
    if (schema?.["x-license"] !== "MIT") errors.push(`the ${name} schema must declare MIT license metadata`);
    if (schema?.additionalProperties !== false) errors.push(`the ${name} schema must reject undeclared columns`);
    if (!sameValues(Object.keys(schema?.properties ?? {}), columns)) errors.push(`the ${name} schema must declare every ADR 0010 column`);
    if (!sameValues(schema?.required ?? [], columns)) errors.push(`every ${name} column must be present on the wire`);
  }
  const declaredTypes = envelope?.$defs?.eventTypeId?.enum;
  if (!sameSequence(declaredTypes, (vocabulary?.event_types ?? []).map((type) => type.id))) {
    errors.push("the event envelope's event_type enumeration has drifted from the vocabulary; run `just vocab-sync`");
  }
  if (!sameValues(envelope?.properties?.consent_purposes?.items?.enum ?? [], vocabulary?.consent_purposes ?? [])) {
    errors.push("the event envelope's consent purposes have drifted from the vocabulary");
  }
  if (!sameValues(impression?.$defs?.surfaceId?.enum ?? [], (vocabulary?.surfaces ?? []).map((surface) => surface.id))) {
    errors.push("the impression surface enumeration has drifted from the vocabulary; run `just vocab-sync`");
  }
  return errors;
}

export function validateEventFixtureSet(vocabulary, fixtures) {
  const errors = [];
  const names = new Set();
  const covered = new Set();
  const rejections = new Set();
  const valid = { event: 0, impression: 0 };
  const invalid = { event: 0, impression: 0 };
  const types = new Map((vocabulary?.event_types ?? []).map((type) => [type.id, type]));

  for (const fixture of fixtures) {
    for (const field of ["name", "envelope", "valid", "description", "document"]) {
      if (!(field in fixture)) errors.push(`fixture ${fixture.name ?? "?"} is missing ${field}`);
    }
    if (names.has(fixture.name)) errors.push(`duplicate fixture name ${fixture.name}`);
    names.add(fixture.name);
    if (fixture.file !== undefined && fixture.file !== `${fixture.name}.json`) errors.push(`fixture ${fixture.name} does not match its file name`);
    if (!["event", "impression"].includes(fixture.envelope)) {
      errors.push(`fixture ${fixture.name} names an unknown envelope: ${fixture.envelope}`);
      continue;
    }
    if (fixture.valid === false) {
      invalid[fixture.envelope] += 1;
      if (typeof fixture.rejection !== "string" || fixture.rejection === "") errors.push(`invalid fixture ${fixture.name} must name what rejects it`);
      else rejections.add(fixture.rejection);
      continue;
    }
    valid[fixture.envelope] += 1;
    if ("rejection" in fixture) errors.push(`valid fixture ${fixture.name} must not name a rejection`);
    if (fixture.envelope !== "event") continue;
    const type = types.get(fixture.document?.event_type);
    if (type === undefined) {
      errors.push(`valid fixture ${fixture.name} carries an event type outside the vocabulary`);
      continue;
    }
    covered.add(type.id);
    if (fixture.document.schema_version !== type.schema_version) errors.push(`fixture ${fixture.name} disagrees with the payload schema version of ${type.id}`);
  }

  for (const envelope of ["event", "impression"]) {
    if (valid[envelope] === 0) errors.push(`the ${envelope} envelope has no valid example`);
    if (invalid[envelope] === 0) errors.push(`the ${envelope} envelope has no invalid example`);
  }
  for (const type of types.keys()) {
    if (!covered.has(type)) errors.push(`event type has no valid fixture: ${type}`);
  }
  for (const rejection of REQUIRED_EVENT_REJECTIONS) {
    if (!rejections.has(rejection)) errors.push(`required rejection fixture is missing: ${rejection}`);
  }
  return errors;
}

// ---------------------------------------------------------------------------
// ADR 0011: catalog identifiers and manufacturing credits.
//
// The two mappers below are the reference implementation the conformance
// fixtures are proved against. Every vendored mapper (the Rust Discogs
// producer, the shared Python runtime) must reproduce these blocks byte for
// byte after canonical JSON serialisation.
// ---------------------------------------------------------------------------

const IDENTIFIER_TYPES_V1 = ["barcode", "matrix_runout", "label_code", "rights_society", "asin", "other", "catalog_number"];
const IDENTIFIER_ALIAS_NAMESPACES = [
  ["barcode", "barcode"],
  ["catalog_number", "catalog_number"],
  ["matrix", "matrix_runout"],
];
const IDENTIFIER_NORMALIZATIONS = ["digits_only", "upper_collapse_space", "collapse_space"];
const IDENTIFIER_PROVIDERS = ["discogs", "musicbrainz"];
const REQUIRED_IDENTIFIER_FIXTURES = [
  "discogs-barcode-and-catalogue-number",
  "discogs-matrix-runout-inscriptions",
  "discogs-label-code-and-rights-society",
  "discogs-mapped-to-other",
  "discogs-unmapped-type",
  "discogs-no-identifiers",
  "discogs-malformed-entries",
  "discogs-duplicate-alias-values",
];
const COMPANY_ROLE_CATEGORIES = [
  "manufacturing",
  "mastering",
  "lacquer",
  "pressing",
  "distribution",
  "marketing",
  "rights",
  "recording_facility",
  "other",
];
const REQUIRED_COMPANY_FIXTURES = [
  "discogs-pressing-and-transfer-master",
  "discogs-rights-holders",
  "discogs-distribution-and-marketing",
  "discogs-recording-facilities",
  "discogs-manufacturing-and-print",
  "discogs-unmapped-role",
  "discogs-no-companies",
  "discogs-malformed-entries",
];
const ALIAS_KEY_SEPARATOR = "\u0000";

function compareByCodePoint(left, right) {
  const leftPoints = Array.from(left);
  const rightPoints = Array.from(right);
  const length = Math.min(leftPoints.length, rightPoints.length);
  for (let index = 0; index < length; index += 1) {
    const difference = leftPoints[index].codePointAt(0) - rightPoints[index].codePointAt(0);
    if (difference !== 0) return difference;
  }
  return leftPoints.length - rightPoints.length;
}

function sortedUniqueByCodePoint(values) {
  return [...new Set(values)].sort(compareByCodePoint);
}

function isSortedByCodePoint(values) {
  return JSON.stringify(values) === JSON.stringify([...values].sort(compareByCodePoint));
}

// An upstream name we do not control must never resolve to an inherited
// Object.prototype member, or a genuinely unknown Discogs string would be
// treated as mapped instead of landing in `unmapped`.
function ownGet(map, key) {
  return Object.hasOwn(map ?? {}, key) ? map[key] : undefined;
}

function isPlainEntry(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function trimmedString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeIdentifierValue(normalization, value) {
  if (normalization === "digits_only") return [...value].filter((character) => character >= "0" && character <= "9").join("");
  const collapsed = value.trim().replace(/\s+/g, " ");
  return normalization === "upper_collapse_space" ? collapsed.toUpperCase() : collapsed;
}

export function mapIdentifierBlock(vocabulary, input) {
  const items = [];
  const unmapped = [];
  const types = vocabulary?.discogs?.types ?? {};
  const absentCatalogNumber = vocabulary?.discogs?.absent_catalog_number ?? "none";

  for (const entry of Array.isArray(input?.identifiers) ? input.identifiers : []) {
    if (!isPlainEntry(entry)) continue;
    const rawType = trimmedString(entry.type);
    const value = trimmedString(entry.value);
    if (rawType === "" || value === "") continue;
    const mapped = ownGet(types, rawType);
    if (mapped === undefined) unmapped.push(rawType);
    const description = trimmedString(entry.description);
    items.push({
      type: mapped ?? vocabulary.unmapped_type,
      value,
      description: description === "" ? null : description,
      source: { provider: "discogs", type: rawType, field: "identifiers" },
    });
  }

  for (const entry of Array.isArray(input?.labels) ? input.labels : []) {
    if (!isPlainEntry(entry)) continue;
    const catalogNumber = trimmedString(entry.catno);
    if (catalogNumber === "" || catalogNumber.toLowerCase() === absentCatalogNumber) continue;
    items.push({
      type: "catalog_number",
      value: catalogNumber,
      description: null,
      source: { provider: "discogs", type: null, field: "labels[].catno" },
    });
  }

  const namespaces = new Map((vocabulary?.alias_namespaces ?? []).map((namespace) => [namespace.type, namespace]));
  const aliases = new Map();
  for (const item of items) {
    const namespace = namespaces.get(item.type);
    if (namespace === undefined) continue;
    const externalId = normalizeIdentifierValue(namespace.normalization, item.value);
    if (externalId === "") continue;
    aliases.set(`${namespace.provider}${ALIAS_KEY_SEPARATOR}${externalId}`, { provider: namespace.provider, external_id: externalId });
  }

  return {
    identifiers_version: vocabulary.vocabulary_version,
    items,
    types: sortedUniqueByCodePoint(items.map((item) => item.type)),
    aliases: [...aliases.keys()].sort(compareByCodePoint).map((key) => aliases.get(key)),
    unmapped: { types: sortedUniqueByCodePoint(unmapped) },
  };
}

// MusicBrainz carries no free-form typed identifiers list: a release resource exposes at
// most one barcode (a scalar `barcode` field) and, per label-info entry, at most one
// catalogue number (`label-info[].catalog-number`). Both are looked up through
// `vocabulary.musicbrainz.types` by the MusicBrainz field name itself, exactly as the Discogs
// mapper looks up its raw `identifiers[].type` strings, so an upstream field the vocabulary
// does not (yet) recognise still lands in `unmapped` rather than being silently dropped.
export function mapMusicBrainzIdentifierBlock(vocabulary, input) {
  const items = [];
  const unmapped = [];
  const types = vocabulary?.musicbrainz?.types ?? {};

  const barcode = trimmedString(input?.barcode);
  if (barcode !== "") {
    const mapped = ownGet(types, "barcode");
    if (mapped === undefined) unmapped.push("barcode");
    items.push({
      type: mapped ?? vocabulary.unmapped_type,
      value: barcode,
      description: null,
      source: { provider: "musicbrainz", type: null, field: "barcode" },
    });
  }

  for (const entry of Array.isArray(input?.["label-info"]) ? input["label-info"] : []) {
    if (!isPlainEntry(entry)) continue;
    const catalogNumber = trimmedString(entry["catalog-number"]);
    if (catalogNumber === "") continue;
    const mapped = ownGet(types, "catalog-number");
    if (mapped === undefined) unmapped.push("catalog-number");
    items.push({
      type: mapped ?? vocabulary.unmapped_type,
      value: catalogNumber,
      description: null,
      source: { provider: "musicbrainz", type: null, field: "label-info[].catalog-number" },
    });
  }

  const namespaces = new Map((vocabulary?.alias_namespaces ?? []).map((namespace) => [namespace.type, namespace]));
  const aliases = new Map();
  for (const item of items) {
    const namespace = namespaces.get(item.type);
    if (namespace === undefined) continue;
    const externalId = normalizeIdentifierValue(namespace.normalization, item.value);
    if (externalId === "") continue;
    aliases.set(`${namespace.provider}${ALIAS_KEY_SEPARATOR}${externalId}`, { provider: namespace.provider, external_id: externalId });
  }

  return {
    identifiers_version: vocabulary.vocabulary_version,
    items,
    types: sortedUniqueByCodePoint(items.map((item) => item.type)),
    aliases: [...aliases.keys()].sort(compareByCodePoint).map((key) => aliases.get(key)),
    unmapped: { types: sortedUniqueByCodePoint(unmapped) },
  };
}

export function mapCompanyBlock(vocabulary, input) {
  const items = [];
  const unmapped = [];
  const roles = vocabulary?.discogs?.roles ?? {};

  for (const entry of Array.isArray(input?.companies) ? input.companies : []) {
    if (!isPlainEntry(entry)) continue;
    const name = trimmedString(entry.name);
    const role = trimmedString(entry.entity_type_name);
    if (name === "" || role === "") continue;
    const category = ownGet(roles, role);
    if (category === undefined) unmapped.push(role);
    const catalogNumber = trimmedString(entry.catno);
    const entityType = trimmedString(entry.entity_type) || (Number.isInteger(entry.entity_type) ? String(entry.entity_type) : "");
    items.push({
      name,
      discogs_id: Number.isInteger(entry.id) && entry.id > 0 ? entry.id : null,
      role,
      role_category: category ?? vocabulary.unmapped_category,
      catno: catalogNumber === "" ? null : catalogNumber,
      source: { provider: "discogs", entity_type: /^[0-9]+$/.test(entityType) ? entityType : null },
    });
  }

  return {
    companies_version: vocabulary.vocabulary_version,
    items,
    role_categories: sortedUniqueByCodePoint(items.map((item) => item.role_category)),
    unmapped: { roles: sortedUniqueByCodePoint(unmapped) },
  };
}

export function validateIdentifierVocabulary(vocabulary) {
  const errors = [];
  if (vocabulary?.vocabulary_version !== "1") errors.push("the identifier vocabulary must declare vocabulary_version 1");
  if (vocabulary?.license !== "MIT") errors.push("the identifier vocabulary must declare MIT license metadata");
  if (vocabulary?.unmapped_type !== "other") errors.push("an unrecognised identifier type must fall to other");

  const declared = vocabulary?.identifier_types ?? [];
  if (!sameSequence(declared.map((type) => type.id), IDENTIFIER_TYPES_V1)) {
    errors.push("identifier types must be the closed ADR 0011 set in declaration order");
  }
  const aliasTypes = declared.filter((type) => type.alias_provider !== null).map((type) => type.id);
  if (!sameValues(aliasTypes, IDENTIFIER_ALIAS_NAMESPACES.map(([, type]) => type))) {
    errors.push("exactly barcode, catalog_number, and matrix_runout may mint provider aliases");
  }

  const namespaces = vocabulary?.alias_namespaces ?? [];
  if (!sameSequence(namespaces.map((namespace) => [namespace.provider, namespace.type]), IDENTIFIER_ALIAS_NAMESPACES)) {
    errors.push("the alias namespaces must be the closed ADR 0009 providers in declaration order");
  }
  const normalizations = new Set((vocabulary?.normalizations ?? []).map((normalization) => normalization.id));
  if (!sameValues([...normalizations], IDENTIFIER_NORMALIZATIONS)) errors.push("the declared normalizations must be the closed ADR 0011 set");
  for (const namespace of namespaces) {
    const type = declared.find((entry) => entry.id === namespace.type);
    if (type?.alias_provider !== namespace.provider) errors.push(`alias namespace ${namespace.provider} disagrees with the type that declares it`);
    if (!normalizations.has(namespace.normalization)) errors.push(`alias namespace ${namespace.provider} names an undeclared normalization`);
    if (namespace.alias_source !== "catalog") errors.push(`alias namespace ${namespace.provider} must mint catalog-sourced aliases`);
  }

  const mapping = vocabulary?.discogs?.types ?? {};
  const keys = Object.keys(mapping);
  if (!isSortedByCodePoint(keys)) errors.push("the raw Discogs identifier type strings must be sorted");
  const targets = new Set();
  for (const key of keys) {
    const target = mapping[key];
    if (!IDENTIFIER_TYPES_V1.includes(target)) errors.push(`raw identifier type ${key} maps to an undeclared type: ${target}`);
    if (target === "catalog_number") errors.push("no raw identifier type maps to catalog_number: it is lifted from the label entries");
    targets.add(target);
  }
  for (const type of IDENTIFIER_TYPES_V1) {
    if (type === "catalog_number" || targets.has(type)) continue;
    errors.push(`identifier type carries no raw Discogs string: ${type}`);
  }

  if (vocabulary?.musicbrainz?.barcode_field !== "barcode") errors.push("the MusicBrainz vocabulary must record the release barcode field");
  if (vocabulary?.musicbrainz?.catalog_number_field !== "label-info[].catalog-number") {
    errors.push("the MusicBrainz vocabulary must record the release label-info catalogue number field");
  }
  const musicbrainzMapping = vocabulary?.musicbrainz?.types ?? {};
  const musicbrainzKeys = Object.keys(musicbrainzMapping);
  if (!isSortedByCodePoint(musicbrainzKeys)) errors.push("the raw MusicBrainz identifier field names must be sorted");
  for (const key of musicbrainzKeys) {
    const target = musicbrainzMapping[key];
    if (!IDENTIFIER_TYPES_V1.includes(target)) errors.push(`raw MusicBrainz field ${key} maps to an undeclared type: ${target}`);
  }
  return errors;
}

export function validateCompanyRoleVocabulary(vocabulary) {
  const errors = [];
  if (vocabulary?.vocabulary_version !== "1") errors.push("the company-role vocabulary must declare vocabulary_version 1");
  if (vocabulary?.license !== "MIT") errors.push("the company-role vocabulary must declare MIT license metadata");
  if (vocabulary?.unmapped_category !== "other") errors.push("an unrecognised company role must fall to other");
  if (!sameSequence((vocabulary?.role_categories ?? []).map((category) => category.id), COMPANY_ROLE_CATEGORIES)) {
    errors.push("role categories must be the closed ADR 0011 set in declaration order");
  }
  if (vocabulary?.discogs?.excluded_field !== "labels") {
    errors.push("the vocabulary must record that the issuing-label relation is not a company credit");
  }

  const mapping = vocabulary?.discogs?.roles ?? {};
  const keys = Object.keys(mapping);
  if (!isSortedByCodePoint(keys)) errors.push("the raw Discogs company role strings must be sorted");
  const targets = new Set();
  for (const key of keys) {
    const target = mapping[key];
    if (!COMPANY_ROLE_CATEGORIES.includes(target)) errors.push(`raw company role ${key} maps to an undeclared category: ${target}`);
    targets.add(target);
  }
  for (const category of COMPANY_ROLE_CATEGORIES) {
    if (!targets.has(category)) errors.push(`role category carries no raw Discogs role: ${category}`);
  }
  if (Object.hasOwn(mapping, "Label")) errors.push("the issuing label is not a company credit and must not be mapped as one");
  return errors;
}

function validateBlockFixtureSet(fixtures, mapForProvider, allowedProviders, required, subject) {
  const errors = [];
  const names = new Set();
  for (const fixture of fixtures) {
    for (const field of ["name", "provider", "description", "input", "expected"]) {
      if (!(field in fixture)) errors.push(`fixture ${fixture.name ?? "?"} is missing ${field}`);
    }
    if (names.has(fixture.name)) errors.push(`duplicate fixture name ${fixture.name}`);
    names.add(fixture.name);
    if (fixture.file !== undefined && fixture.file !== `${fixture.name}.json`) errors.push(`fixture ${fixture.name} does not match its file name`);
    if (!allowedProviders.includes(fixture.provider)) errors.push(`fixture ${fixture.name} names a provider outside version 1: ${fixture.provider}`);
    let actual;
    try {
      actual = mapForProvider(fixture.provider)(fixture.input);
    } catch (error) {
      errors.push(`fixture ${fixture.name}: ${error.message}`);
      continue;
    }
    if (JSON.stringify(actual) !== JSON.stringify(fixture.expected)) {
      errors.push(`fixture ${fixture.name} expected ${subject} differs from the reference mapper`);
    }
  }
  for (const name of required) {
    if (!names.has(name)) errors.push(`required conformance fixture is missing: ${name}`);
  }
  return errors;
}

export function validateIdentifierFixtureSet(vocabulary, fixtures) {
  const mapForProvider = (provider) =>
    provider === "musicbrainz" ? (input) => mapMusicBrainzIdentifierBlock(vocabulary, input) : (input) => mapIdentifierBlock(vocabulary, input);
  const errors = validateBlockFixtureSet(fixtures, mapForProvider, IDENTIFIER_PROVIDERS, REQUIRED_IDENTIFIER_FIXTURES, "identifiers block");
  if (!fixtures.some((fixture) => (fixture.expected?.unmapped?.types ?? []).length > 0)) {
    errors.push("no fixture proves that an unrecognised raw identifier type is preserved");
  }
  const minted = new Set(fixtures.flatMap((fixture) => (fixture.expected?.aliases ?? []).map((alias) => alias.provider)));
  for (const [provider] of IDENTIFIER_ALIAS_NAMESPACES) {
    if (!minted.has(provider)) errors.push(`no fixture mints an alias in the ${provider} namespace`);
  }
  if (fixtures.filter((fixture) => fixture.provider === "musicbrainz").length < 2) {
    errors.push("at least two MusicBrainz conformance fixtures are required");
  }
  return errors;
}

export function validateCompanyFixtureSet(vocabulary, fixtures) {
  const errors = validateBlockFixtureSet(
    fixtures,
    () => (input) => mapCompanyBlock(vocabulary, input),
    ["discogs"],
    REQUIRED_COMPANY_FIXTURES,
    "companies block",
  );
  if (!fixtures.some((fixture) => (fixture.expected?.unmapped?.roles ?? []).length > 0)) {
    errors.push("no fixture proves that an unrecognised raw company role is preserved");
  }
  const covered = new Set(fixtures.flatMap((fixture) => fixture.expected?.role_categories ?? []));
  for (const category of COMPANY_ROLE_CATEGORIES) {
    if (!covered.has(category)) errors.push(`role category has no conformance fixture: ${category}`);
  }
  return errors;
}

// A docs index entry counts only as a Markdown link target, so prose that names a file does not satisfy it.
function linkedPaths(markdown, fromDirectory) {
  const targets = new Set();
  for (const raw of extractLinks(markdown)) {
    const link = raw.replace(/^<|>$/g, "").split("#", 1)[0];
    if (!link || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(link)) continue;
    targets.add(posix.normalize(posix.join(fromDirectory, decodeURIComponent(link))));
  }
  return targets;
}

// Every ADR and spike must be reachable from docs/README.md, and every top-level directory must own a row
// in README.md's "What lives here" table. Deleting an index line or a row must fail `just check`.
export function validateDocumentationIndex({ docsReadme, readme, adrFiles, spikeDirectories, spikeReports, topLevelDirectories }) {
  const errors = [];
  const docsLinks = linkedPaths(docsReadme, "docs");
  for (const file of adrFiles) {
    if (!docsLinks.has(`docs/adr/${file}`)) errors.push(`docs/README.md does not link docs/adr/${file}`);
  }
  for (const directory of spikeDirectories) {
    const prefix = `docs/spikes/${directory}`;
    // A spike directory holds the results data behind a report, written as docs/spikes/<directory>-<title>.md.
    const linked = [...docsLinks].some((target) => target === prefix || target.startsWith(`${prefix}/`) || target.startsWith(`${prefix}-`));
    if (!linked) errors.push(`docs/README.md does not link docs/spikes/${directory}/`);
  }
  // A report whose spike kept no results has no directory, so each report is also checked by name.
  for (const file of spikeReports) {
    if (!docsLinks.has(`docs/spikes/${file}`)) errors.push(`docs/README.md does not link docs/spikes/${file}`);
  }
  const section = readme.split(/^## What lives here\s*$/m)[1]?.split(/^## /m)[0];
  if (section === undefined) return [...errors, "README.md has no 'What lives here' section"];
  const rowPaths = section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .flatMap((line) => [...line.split("|")[1].matchAll(/`([^`]+)`/g)].map((match) => match[1]));
  for (const directory of topLevelDirectories) {
    if (!rowPaths.some((path) => path === `${directory}/` || path.startsWith(`${directory}/`))) {
      errors.push(`README.md's 'What lives here' table has no row for ${directory}/`);
    }
  }
  return errors;
}
