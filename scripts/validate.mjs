// SPDX-License-Identifier: MIT

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { validateAccentTokens, validateStateTokens } from "./brand-tokens.mjs";
import { validateGenreTree } from "./genre-tree.mjs";
import { validateReviewQueue, validateTagLookup, validateTagVocabulary } from "./mb-tag-genre.mjs";
import { validateTaxonomy } from "./media-mapper.mjs";
import {
  REPOSITORY_COUNT_DOCUMENTS,
  extractLinks,
  findExposureIssues,
  sorted,
  validateActionReference,
  validateAutomationPin,
  validateCanonicalCatalog,
  validateCatalogContract,
  validateCompanyFixtureSet,
  validateDocumentationIndex,
  validateCatalogLicenses,
  validateDesignCatalogEntry,
  validateCompanyRoleVocabulary,
  validateEventEnvelopeContract,
  validateEventFixtureSet,
  validateEventVocabulary,
  validateFixtureSet,
  validateIdentifierFixtureSet,
  validateIdentifierVocabulary,
  validateIdentityVocabulary,
  validateOrganizationVerification,
  validatePortfolioEffectiveness,
  validateRepositoryAdditions,
  validateRepositoryCountClaims,
  validateRepowiseDefectRisk,
  validateSharedDeliveryRollout,
  validateTargetedDefectAudit,
  validateTelemetryDecision,
  validateVocabularyConsumerEdges,
} from "./validation-policy.mjs";
import {
  SPIKE_EVIDENCE_DOCUMENTS,
  describeSpikeEvidence,
  inventoryDependencyFiles,
  validateDependencyBoundary,
  validateSpikeEvidenceDocuments,
} from "./dependency-boundary.mjs";
import { validateControlBytes } from "./control-bytes.mjs";
import { GateError, ROOT, runGate, sha256 } from "./tooling.mjs";
import { VENDORED_VOCABULARIES, VOCABULARY_MANIFEST, collectVocabularyInputs, validateVocabularyDigests, vocabularyFiles } from "./vocabulary-digests.mjs";
import { CHANGELOG, collectContractInputs, contractManifestPath, validateContractManifests } from "./contract-manifests.mjs";
export {
  extractLinks,
  findExposureIssues,
  validateActionReference,
  validateAutomationPin,
  validateCanonicalCatalog,
  validateCatalogContract,
  validateEventEnvelopeContract,
  validateEventFixtureSet,
  validateEventVocabulary,
  validateFixtureSet,
  validateIdentityVocabulary,
  validateOrganizationVerification,
  validatePortfolioEffectiveness,
  validateRepositoryAdditions,
  validateRepowiseDefectRisk,
  validateSharedDeliveryRollout,
  validateTargetedDefectAudit,
  validateDocumentationIndex,
  validateTelemetryDecision,
} from "./validation-policy.mjs";

const MIT_SHA256 = "9572d39cdc09c0b2cd792a14fef5dcc4ed1b955d9b1ea2a3d0c058221fa5f391";
// Jura and its license as published in google/fonts ofl/jura at 6e4b84c976cadb3c49a40fd9a1c203e4f7fcf2da.
const BRAND_FONT_SHA256 = {
  "brand/fonts/Jura[wght].ttf": "188b415d44810d68b4d6b4a8c281f864184c2b8edc5e88e6357c89f7b44075bf",
  "brand/fonts/OFL.txt": "54d85ef76f1fcf89671e196a9bca6b02683c68277caa89d89ff1b63a5fe9c421",
};
// 12 SVG, manifest, and CSS outputs, and the 7 PNG and ICO outputs resvg renders from them.
const BRAND_OUTPUTS = 19;
const REQUIRED_FILES = [
  ".github/dependabot.yml",
  ".github/workflows/ci.yml",
  ".gitignore",
  ".mise.toml",
  "AGENTS.md",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "Justfile",
  "LICENSE",
  "NOTICE",
  "PUBLICATION.md",
  "README.md",
  "TRADEMARKS.md",
  "brand/README.md",
  "brand/assets.sha256",
  "brand/consumers.json",
  "brand/font.mjs",
  "brand/fonts/Jura[wght].ttf",
  "brand/fonts/OFL.txt",
  "brand/mark.mjs",
  "brand/raster.mjs",
  "brand/render.mjs",
  "brand/tokens.json",
  "catalog/README.md",
  "catalog/repositories.json",
  "catalog/repositories.schema.json",
  "docs/README.md",
  "docs/adr/0001-repository-ownership-boundary.md",
  "docs/adr/0002-shared-automation-boundary.md",
  "docs/adr/0003-agpl-commercial-licensing.md",
  "docs/adr/0004-beadhive-compatible-branch-policy.md",
  "docs/adr/0005-source-owned-catalog-ingestion.md",
  "docs/adr/0006-opentelemetry-metrics.md",
  "docs/adr/0007-canonical-media-taxonomy.md",
  "docs/adr/0008-victoriametrics-tracing-runtime-alerting.md",
  "docs/adr/0009-native-identity-and-provider-aliases.md",
  "docs/adr/0010-first-party-events-consent-and-deletion.md",
  "docs/adr/0011-catalog-identifiers-and-manufacturing-credits.md",
  "docs/adr/0012-postgresql-property-graph-migration.md",
  "docs/audits/organization-wide-verification-2026-09-13.md",
  "docs/programs/catalog-identifiers.md",
  "docs/audits/portfolio-effectiveness-2026-09-14.md",
  "docs/audits/repowise-defect-risk-2026-09-14.md",
  "docs/audits/shared-delivery-rollout-2026-09-14.md",
  "docs/audits/targeted-defect-audit-2026-09-14.md",
  "docs/programs/media-taxonomy.md",
  "docs/programs/native-identity-and-events.md",
  "docs/programs/neo4j-to-postgresql-graph.md",
  "fixtures/catalog-valid.json",
  "mise.lock",
  "scripts/brand-consumers.mjs",
  "scripts/brand-consumers.test.mjs",
  "scripts/brand-font.test.mjs",
  "scripts/brand-guide.test.mjs",
  "scripts/brand-tokens.mjs",
  "scripts/brand-tokens.test.mjs",
  "scripts/build.mjs",
  "scripts/audit-catalog-fixtures.py",
  "scripts/audit-disposable-mutations.py",
  "scripts/audit-real-database-mutations.py",
  "scripts/check-governance.mjs",
  "scripts/check-recipes.mjs",
  "scripts/check-recipes.test.mjs",
  "scripts/check-secrets.sh",
  "scripts/contract-manifests.mjs",
  "scripts/contract-manifests.test.mjs",
  "scripts/discogs-genre-tree.py",
  "scripts/genre-tree.mjs",
  "scripts/genre-tree.test.mjs",
  "scripts/lookup-status.mjs",
  "scripts/lookup-status.test.mjs",
  "scripts/mb-tag-drift.mjs",
  "scripts/mb-tag-drift.test.mjs",
  "scripts/mb-tag-genre.mjs",
  "scripts/mb-tag-genre.py",
  "scripts/mb-tag-genre.test.mjs",
  "scripts/mb-tag-review.mjs",
  "scripts/mb-tag-review.test.mjs",
  "scripts/media-mapper.mjs",
  "scripts/publication-readiness.mjs",
  "scripts/tooling.mjs",
  "scripts/validate.mjs",
  "scripts/validate.test.mjs",
  "scripts/validation-policy.mjs",
  "scripts/vocabulary-digests.mjs",
  "scripts/vocabulary-golden.test.mjs",
  "taxonomy/company-roles/README.md",
  "taxonomy/company-roles/v1/contract.sha256",
  "taxonomy/company-roles/v1/company-block.schema.json",
  "taxonomy/company-roles/v1/company-roles.json",
  "taxonomy/company-roles/v1/company-roles.schema.json",
  "taxonomy/company-roles/v1/fixtures/discogs-company-catalogue-number.json",
  "taxonomy/company-roles/v1/fixtures/discogs-distribution-and-marketing.json",
  "taxonomy/company-roles/v1/fixtures/discogs-issuing-label-excluded.json",
  "taxonomy/company-roles/v1/fixtures/discogs-malformed-entries.json",
  "taxonomy/company-roles/v1/fixtures/discogs-manufacturing-and-print.json",
  "taxonomy/company-roles/v1/fixtures/discogs-no-companies.json",
  "taxonomy/company-roles/v1/fixtures/discogs-pressing-and-transfer-master.json",
  "taxonomy/company-roles/v1/fixtures/discogs-recording-facilities.json",
  "taxonomy/company-roles/v1/fixtures/discogs-rights-holders.json",
  "taxonomy/company-roles/v1/fixtures/discogs-unmapped-role.json",
  "taxonomy/events/README.md",
  "taxonomy/events/v1/contract.sha256",
  "taxonomy/events/v1/event-envelope.schema.json",
  "taxonomy/events/v1/event-types.json",
  "taxonomy/events/v1/event-types.schema.json",
  "taxonomy/events/v1/fixtures/event-account-erasure-requested.json",
  "taxonomy/events/v1/fixtures/event-account-export-requested.json",
  "taxonomy/events/v1/fixtures/event-collection-item-added.json",
  "taxonomy/events/v1/fixtures/event-collection-item-removed.json",
  "taxonomy/events/v1/fixtures/event-collection-item-updated.json",
  "taxonomy/events/v1/fixtures/event-consent-granted.json",
  "taxonomy/events/v1/fixtures/event-consent-revoked.json",
  "taxonomy/events/v1/fixtures/event-recommendation-dismissed.json",
  "taxonomy/events/v1/fixtures/event-recommendation-hidden.json",
  "taxonomy/events/v1/fixtures/event-recommendation-opened.json",
  "taxonomy/events/v1/fixtures/event-recommendation-saved.json",
  "taxonomy/events/v1/fixtures/event-recommendation-shown.json",
  "taxonomy/events/v1/fixtures/event-search-query.json",
  "taxonomy/events/v1/fixtures/event-search-result-impression.json",
  "taxonomy/events/v1/fixtures/event-wantlist-item-added.json",
  "taxonomy/events/v1/fixtures/event-wantlist-item-removed.json",
  "taxonomy/events/v1/fixtures/impression-recommendation-shown.json",
  "taxonomy/events/v1/fixtures/impression-search-result.json",
  "taxonomy/events/v1/fixtures/invalid-event-missing-consent-purposes.json",
  "taxonomy/events/v1/fixtures/invalid-event-unknown-type.json",
  "taxonomy/events/v1/fixtures/invalid-impression-missing-candidate-set-id.json",
  "taxonomy/events/v1/fixtures/invalid-impression-missing-policy-id.json",
  "taxonomy/events/v1/impression.schema.json",
  "taxonomy/identifiers/README.md",
  "taxonomy/identifiers/v1/contract.sha256",
  "taxonomy/identifiers/v1/fixtures/discogs-absent-catalogue-number.json",
  "taxonomy/identifiers/v1/fixtures/discogs-asin-and-isrc.json",
  "taxonomy/identifiers/v1/fixtures/discogs-barcode-and-catalogue-number.json",
  "taxonomy/identifiers/v1/fixtures/discogs-duplicate-alias-values.json",
  "taxonomy/identifiers/v1/fixtures/discogs-label-code-and-rights-society.json",
  "taxonomy/identifiers/v1/fixtures/discogs-malformed-entries.json",
  "taxonomy/identifiers/v1/fixtures/discogs-mapped-to-other.json",
  "taxonomy/identifiers/v1/fixtures/discogs-matrix-runout-inscriptions.json",
  "taxonomy/identifiers/v1/fixtures/discogs-no-identifiers.json",
  "taxonomy/identifiers/v1/fixtures/discogs-unmapped-type.json",
  "taxonomy/identifiers/v1/fixtures/musicbrainz-absent-barcode-and-malformed-label-info.json",
  "taxonomy/identifiers/v1/fixtures/musicbrainz-barcode-and-catalogue-number.json",
  "taxonomy/identifiers/v1/identifier-block.schema.json",
  "taxonomy/identifiers/v1/identifier-types.json",
  "taxonomy/identifiers/v1/identifier-types.schema.json",
  "taxonomy/identity/README.md",
  "taxonomy/identity/v1/contract.sha256",
  "taxonomy/identity/v1/identity-vocabulary.json",
  "taxonomy/identity/v1/identity-vocabulary.schema.json",
  "taxonomy/mb-tag-genre/README.md",
  "taxonomy/mb-tag-genre/review/core.js",
  "taxonomy/mb-tag-genre/review/data.js",
  "taxonomy/mb-tag-genre/review/index.html",
  "taxonomy/mb-tag-genre/v1/captures/claude-opus-5-5.jsonl",
  "taxonomy/mb-tag-genre/v1/captures/jev-1.14.0.jsonl",
  "taxonomy/mb-tag-genre/v1/discogs-genre-tree.json",
  "taxonomy/mb-tag-genre/v1/discogs-genre-tree.schema.json",
  "taxonomy/mb-tag-genre/v1/fixtures/discogs-genre-tree-sample.json",
  "taxonomy/mb-tag-genre/v1/fixtures/spike-569/README.md",
  "taxonomy/mb-tag-genre/v1/fixtures/spike-569/mb-tag-genre.json",
  "taxonomy/mb-tag-genre/v1/fixtures/spike-569/review-queue.json",
  "taxonomy/mb-tag-genre/v1/mb-tag-genre-review-queue.schema.json",
  "taxonomy/mb-tag-genre/v1/mb-tag-genre.json",
  "taxonomy/mb-tag-genre/v1/mb-tag-genre.schema.json",
  "taxonomy/mb-tag-genre/v1/review-queue.json",
  "taxonomy/mb-tag-genre/v1/mb-tag-vocabulary.json",
  "taxonomy/mb-tag-genre/v1/mb-tag-vocabulary.schema.json",
  "taxonomy/media/README.md",
  "taxonomy/media/v1/contract.sha256",
  "taxonomy/media/v1/media-block.schema.json",
  "taxonomy/media/v1/media-taxonomy.json",
  "taxonomy/media/v1/media-taxonomy.schema.json",
  "taxonomy/vocabularies.sha256",
  "verification/organization-wide-v1.json",
  "verification/repository-additions-v1.json",
  "verification/portfolio-effectiveness-v1.json",
  "verification/repowise-defect-risk-v1.json",
  "verification/shared-delivery-rollout-v1.json",
  "verification/targeted-defect-audit-protocol-v1.json",
  "verification/targeted-defect-audit-v1.json",
];

export function trackedFiles(root = ROOT) {
  const result = spawnSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" });
  requireCondition(result.status === 0, `git ls-files failed: ${result.stderr.trim()}`);
  return result.stdout.split("\0").filter(Boolean).map((path) => resolve(root, path));
}

function requireCondition(condition, message) {
  if (!condition) throw new GateError(message);
}

function checkRequiredFiles() {
  const missing = REQUIRED_FILES.filter((path) => !existsSync(resolve(ROOT, path)));
  requireCondition(missing.length === 0, `${missing.length} required file(s) missing:\n${missing.map((path) => `required file is missing: ${path}`).join("\n")}`);
}

// Every problem with a tracked Markdown file's local links, as `file:line: problem`, in tracked-file order.
export function linkProblems(root = ROOT) {
  const problems = [];
  for (const path of trackedFiles(root).filter((item) => extname(item) === ".md")) {
    const markdown = readFileSync(path, "utf8");
    let from = 0;
    for (const rawLink of extractLinks(markdown)) {
      const at = markdown.indexOf(`(${rawLink}`, from);
      if (at !== -1) from = at + 1;
      const where = `${relative(root, path)}:${markdown.slice(0, Math.max(at, 0)).split("\n").length}`;
      const link = rawLink.replace(/^<|>$/g, "");
      if (/^(?:https?:|mailto:)/.test(link) || link.startsWith("#")) continue;
      const targetPart = decodeURIComponent(link.split("#", 1)[0]);
      if (!targetPart) continue;
      const target = resolve(dirname(path), targetPart);
      if (target !== root && !target.startsWith(`${root}${sep}`)) {
        problems.push(`${where}: link escapes the repository: ${link}`);
        continue;
      }
      const exists = existsSync(target) && (statSync(target).isFile() || existsSync(resolve(target, "README.md")));
      if (!exists) problems.push(`${where}: broken local link: ${link}`);
    }
  }
  return problems;
}

function checkLinks() {
  const problems = linkProblems();
  requireCondition(problems.length === 0, `${problems.length} Markdown link problem(s):\n${problems.join("\n")}`);
  console.log("Verified local Markdown links.");
}

function checkCatalog() {
  const schemaPath = resolve(ROOT, "catalog/repositories.schema.json");
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  const errors = validateCatalogContract(schema);
  requireCondition(errors.length === 0, `catalog schema contract:\n- ${errors.join("\n- ")}`);

  const instances = [resolve(ROOT, "fixtures/catalog-valid.json")];
  const catalogPath = resolve(ROOT, "catalog/repositories.json");
  requireCondition(existsSync(catalogPath), "canonical repository catalog is missing");
  const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
  const catalogErrors = validateCanonicalCatalog(catalog);
  requireCondition(catalogErrors.length === 0, `canonical catalog contract:\n- ${catalogErrors.join("\n- ")}`);
  instances.push(catalogPath);
  const countErrors = REPOSITORY_COUNT_DOCUMENTS.flatMap((document) =>
    validateRepositoryCountClaims(readFileSync(resolve(ROOT, document), "utf8"), catalog, document),
  );
  requireCondition(countErrors.length === 0, `stated repository counts differ from the catalog:\n- ${countErrors.join("\n- ")}`);
  const readmes = Object.fromEntries(VENDORED_VOCABULARIES.map((family) => [family.name, { source: family.readme, markdown: readFileSync(resolve(ROOT, family.readme), "utf8") }]));
  const edgeErrors = validateVocabularyConsumerEdges(catalog, readmes, readFileSync(resolve(ROOT, CHANGELOG), "utf8"));
  requireCondition(edgeErrors.length === 0, `vocabulary consumers and catalog edges differ:\n- ${edgeErrors.join("\n- ")}`);
  const trackedPaths = trackedFiles().map((path) => relative(ROOT, path).split(sep).join("/"));
  const designErrors = validateDesignCatalogEntry(catalog, trackedPaths);
  requireCondition(designErrors.length === 0, `design's catalog entry differs from this repository:\n- ${designErrors.join("\n- ")}`);
  const licenseErrors = validateCatalogLicenses(
    catalog,
    readFileSync(resolve(ROOT, "LICENSE"), "utf8"),
    readFileSync(resolve(ROOT, "docs/adr/0003-agpl-commercial-licensing.md"), "utf8"),
  );
  requireCondition(licenseErrors.length === 0, `catalog licenses differ from LICENSE and ADR 0003:\n- ${licenseErrors.join("\n- ")}`);
  for (const arguments_ of [["metaschema", schemaPath], ["validate", schemaPath, ...instances, "--format-assertion"]]) {
    const result = spawnSync("jsonschema", arguments_, { cwd: ROOT, encoding: "utf8" });
    requireCondition(!result.error, `unable to execute the pinned JSON Schema validator: ${result.error?.message}`);
    requireCondition(result.status === 0, `JSON Schema validation failed:\n${result.stdout}${result.stderr}`);
  }
  console.log(`Verified the 2020-12 public catalog schema against ${instances.length} catalog document(s).`);
  console.log(`Verified the repository counts stated in ${REPOSITORY_COUNT_DOCUMENTS.join(", ")} against the catalog.`);
  console.log(`Verified a vendors-vocabulary-from edge for every consumer the ${VENDORED_VOCABULARIES.length} vocabulary READMEs and ${CHANGELOG} name.`);
  console.log("Verified design's catalog license against LICENSE and the ADR 0003 repositories' license and commercial availability.");
  console.log(`Verified design's catalog languages against ${trackedPaths.length} tracked files and its release units against taxonomy/.`);
}

// A vendored vocabulary's bytes must match its reviewed digest in taxonomy/vocabularies.sha256, and its README's
// promotion record must name that same digest. Its whole contract (vocabulary, schemas, and every fixture) must match
// its v1/contract.sha256, and the latest CHANGELOG.md line for it must name that manifest's digest.
function checkVocabularyDigests(name) {
  const errors = validateVocabularyDigests(collectVocabularyInputs(ROOT), [name]);
  requireCondition(errors.length === 0, `reviewed ${name} vocabulary digests:\n- ${errors.join("\n- ")}`);
  const family = VENDORED_VOCABULARIES.find((candidate) => candidate.name === name);
  console.log(`Verified ${vocabularyFiles(family).length} ${name} vocabulary and schema file(s) against ${VOCABULARY_MANIFEST} and the promotion record in ${family.readme}.`);
  const contract = collectContractInputs(ROOT);
  const contractErrors = validateContractManifests(contract, [name]);
  requireCondition(contractErrors.length === 0, `${name} contract manifest:\n- ${contractErrors.join("\n- ")}`);
  console.log(`Verified all ${Object.keys(contract.files[name]).length} ${name} contract file(s) against ${contractManifestPath(family)} and its latest line in ${CHANGELOG}.`);
}

function runJsonSchema(arguments_, message) {
  const result = spawnSync("jsonschema", arguments_, { cwd: ROOT, encoding: "utf8" });
  requireCondition(!result.error, `unable to execute the pinned JSON Schema validator: ${result.error?.message}`);
  requireCondition(result.status === 0, `${message}:\n${result.stdout}${result.stderr}`);
}

function checkTaxonomy() {
  checkVocabularyDigests("media");
  const base = resolve(ROOT, "taxonomy/media/v1");
  const taxonomySchema = resolve(base, "media-taxonomy.schema.json");
  const blockSchema = resolve(base, "media-block.schema.json");
  const taxonomyPath = resolve(base, "media-taxonomy.json");
  for (const schema of [taxonomySchema, blockSchema]) runJsonSchema(["metaschema", schema], `${relative(ROOT, schema)} is not a valid 2020-12 schema`);
  runJsonSchema(["validate", taxonomySchema, taxonomyPath, "--format-assertion"], "media taxonomy does not satisfy its schema");
  const taxonomy = JSON.parse(readFileSync(taxonomyPath, "utf8"));
  const errors = validateTaxonomy(taxonomy);
  requireCondition(errors.length === 0, `media taxonomy structure:\n- ${errors.join("\n- ")}`);
  const fixturePaths = sorted(readdirSync(resolve(base, "fixtures")).filter((name) => name.endsWith(".json"))).map((name) => resolve(base, "fixtures", name));
  requireCondition(fixturePaths.length > 0, "media taxonomy conformance fixtures are missing");
  const fixtures = fixturePaths.map((path) => JSON.parse(readFileSync(path, "utf8")));
  const fixtureErrors = validateFixtureSet(taxonomy, fixtures);
  requireCondition(fixtureErrors.length === 0, `media taxonomy fixtures:\n- ${fixtureErrors.join("\n- ")}`);
  const expectedDirectory = resolve(ROOT, ".build", "media-fixtures");
  rmSync(expectedDirectory, { recursive: true, force: true });
  mkdirSync(expectedDirectory, { recursive: true });
  const expectedPaths = fixtures.map((fixture) => {
    const path = resolve(expectedDirectory, `${fixture.name}.json`);
    writeFileSync(path, `${JSON.stringify(fixture.expected)}\n`, "utf8");
    return path;
  });
  runJsonSchema(["validate", blockSchema, ...expectedPaths, "--format-assertion"], "a fixture's expected media block does not satisfy the media block schema");
  rmSync(expectedDirectory, { recursive: true, force: true });
  console.log(`Verified the media taxonomy, its schemas, and ${fixtures.length} conformance fixtures against the reference mapper.`);
  checkGenreTree();
  checkTagLookup();
}

function checkGenreTree() {
  const base = resolve(ROOT, "taxonomy/mb-tag-genre/v1");
  const schemaPath = resolve(base, "discogs-genre-tree.schema.json");
  const treePath = resolve(base, "discogs-genre-tree.json");
  const fixturePath = resolve(base, "fixtures/discogs-genre-tree-sample.json");
  runJsonSchema(["metaschema", schemaPath], `${relative(ROOT, schemaPath)} is not a valid 2020-12 schema`);
  runJsonSchema(["validate", schemaPath, treePath, fixturePath, "--format-assertion"], "a Discogs genre tree does not satisfy its schema");
  for (const path of [treePath, fixturePath]) {
    const errors = validateGenreTree(JSON.parse(readFileSync(path, "utf8")));
    requireCondition(errors.length === 0, `${relative(ROOT, path)}:\n- ${errors.join("\n- ")}`);
  }
  const tree = JSON.parse(readFileSync(treePath, "utf8"));
  console.log(`Verified the Discogs genre tree (dump ${tree.source.dump_date}): ${tree.counts.genres} genres, ${tree.counts.styles} styles, ${tree.counts.pairs} pairs.`);
}

// mb-tag-genre/v1 (ADR 0020): the vocabulary, every lookup with its review queue, and their schemas. A lookup
// is checked against the tree it names; a publishable lookup must carry no unreviewed model-proposed row.
const TAG_LOOKUPS = [
  { lookup: "mb-tag-genre.json", queue: "review-queue.json", tree: "discogs-genre-tree.json", vocabulary: "mb-tag-vocabulary.json" },
  { lookup: "fixtures/spike-569/mb-tag-genre.json", queue: "fixtures/spike-569/review-queue.json", tree: "fixtures/spike-569/discogs-genre-tree-spike.json", vocabulary: "fixtures/spike-569/vocabulary.json" },
];

function checkTagLookup() {
  const base = resolve(ROOT, "taxonomy/mb-tag-genre/v1");
  const schemas = Object.fromEntries(["mb-tag-vocabulary", "mb-tag-genre", "mb-tag-genre-review-queue"].map((name) => [name, resolve(base, `${name}.schema.json`)]));
  for (const schema of Object.values(schemas)) runJsonSchema(["metaschema", schema], `${relative(ROOT, schema)} is not a valid 2020-12 schema`);
  const vocabularies = [resolve(base, "mb-tag-vocabulary.json"), resolve(base, "fixtures/spike-569/vocabulary.json")];
  runJsonSchema(["validate", schemas["mb-tag-vocabulary"], ...vocabularies, "--format-assertion"], "an mb-tag vocabulary does not satisfy its schema");
  for (const path of vocabularies) {
    const errors = validateTagVocabulary(JSON.parse(readFileSync(path, "utf8")));
    requireCondition(errors.length === 0, `${relative(ROOT, path)}:\n- ${errors.join("\n- ")}`);
  }
  const resolved = TAG_LOOKUPS.map((entry) => Object.fromEntries(Object.entries(entry).map(([key, path]) => [key, resolve(base, path)])));
  runJsonSchema(["validate", schemas["mb-tag-genre"], ...resolved.map((entry) => entry.lookup), "--format-assertion"], "an mb-tag-genre lookup does not satisfy its schema");
  runJsonSchema(["validate", schemas["mb-tag-genre-review-queue"], ...resolved.map((entry) => entry.queue), "--format-assertion"], "an mb-tag-genre review queue does not satisfy its schema");
  for (const entry of resolved) {
    const lookup = JSON.parse(readFileSync(entry.lookup, "utf8"));
    const tree = JSON.parse(readFileSync(entry.tree, "utf8"));
    requireCondition(lookup.source.tree.sha256 === sha256(readFileSync(entry.tree)), `${relative(ROOT, entry.lookup)} was built from a different ${relative(ROOT, entry.tree)}`);
    // Every vocabulary tag at the lookup's min_uses has exactly one row, with the same uses, from the same dump.
    const vocab = JSON.parse(readFileSync(entry.vocabulary, "utf8"));
    const kept = vocab.tags.filter((row) => row.uses >= lookup.source.musicbrainz.min_uses);
    const rowsOf = (rows) => JSON.stringify(rows.map((row) => [row.tag, row.uses]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
    requireCondition(rowsOf(lookup.rows) === rowsOf(kept), `${relative(ROOT, entry.lookup)} rows are not the tags of ${relative(ROOT, entry.vocabulary)} with >= ${lookup.source.musicbrainz.min_uses} uses`);
    requireCondition(lookup.source.musicbrainz.dump === vocab.source.dump && lookup.source.musicbrainz.sha256 === vocab.source.sha256, `${relative(ROOT, entry.lookup)} names a different dump than ${relative(ROOT, entry.vocabulary)}`);
    const errors = [...validateTagLookup(lookup, tree), ...validateReviewQueue(JSON.parse(readFileSync(entry.queue, "utf8")), lookup)];
    requireCondition(errors.length === 0, `${relative(ROOT, entry.lookup)}:\n- ${errors.join("\n- ")}`);
  }
  const vocabulary = JSON.parse(readFileSync(vocabularies[0], "utf8"));
  console.log(`Verified the MusicBrainz tag vocabulary (dump ${vocabulary.source.dump}, ${vocabulary.tags.length} tags with >= ${vocabulary.min_uses} uses) and ${resolved.length} mb-tag-genre lookup(s) with their review queues.`);
}

function expectJsonSchemaFailure(arguments_, message) {
  const result = spawnSync("jsonschema", arguments_, { cwd: ROOT, encoding: "utf8" });
  requireCondition(!result.error, `unable to execute the pinned JSON Schema validator: ${result.error?.message}`);
  requireCondition(result.status !== 0, message);
}

function checkIdentity() {
  checkVocabularyDigests("identity");
  const base = resolve(ROOT, "taxonomy/identity/v1");
  const schemaPath = resolve(base, "identity-vocabulary.schema.json");
  const vocabularyPath = resolve(base, "identity-vocabulary.json");
  runJsonSchema(["metaschema", schemaPath], `${relative(ROOT, schemaPath)} is not a valid 2020-12 schema`);
  runJsonSchema(["validate", schemaPath, vocabularyPath, "--format-assertion"], "the identity vocabulary does not satisfy its schema");
  const vocabulary = JSON.parse(readFileSync(vocabularyPath, "utf8"));
  const errors = validateIdentityVocabulary(vocabulary);
  requireCondition(errors.length === 0, `identity vocabulary:\n- ${errors.join("\n- ")}`);
  console.log(
    `Verified the identity vocabulary and its schema: ${vocabulary.entity_kinds.length} entity kinds, ${vocabulary.providers.length} providers, ${vocabulary.sources.length} alias sources.`,
  );
}

function checkEvents() {
  checkVocabularyDigests("events");
  const base = resolve(ROOT, "taxonomy/events/v1");
  const vocabularySchema = resolve(base, "event-types.schema.json");
  const envelopeSchema = resolve(base, "event-envelope.schema.json");
  const impressionSchema = resolve(base, "impression.schema.json");
  for (const schema of [vocabularySchema, envelopeSchema, impressionSchema]) {
    runJsonSchema(["metaschema", schema], `${relative(ROOT, schema)} is not a valid 2020-12 schema`);
  }
  const vocabularyPath = resolve(base, "event-types.json");
  runJsonSchema(["validate", vocabularySchema, vocabularyPath, "--format-assertion"], "the event-type vocabulary does not satisfy its schema");
  const vocabulary = JSON.parse(readFileSync(vocabularyPath, "utf8"));
  const vocabularyErrors = validateEventVocabulary(vocabulary);
  requireCondition(vocabularyErrors.length === 0, `event-type vocabulary:\n- ${vocabularyErrors.join("\n- ")}`);
  const contractErrors = validateEventEnvelopeContract(
    JSON.parse(readFileSync(envelopeSchema, "utf8")),
    JSON.parse(readFileSync(impressionSchema, "utf8")),
    vocabulary,
  );
  requireCondition(contractErrors.length === 0, `event envelope contract:\n- ${contractErrors.join("\n- ")}`);

  const fixtureDirectory = resolve(base, "fixtures");
  const fixtureFiles = sorted(readdirSync(fixtureDirectory).filter((name) => name.endsWith(".json")));
  requireCondition(fixtureFiles.length > 0, "event conformance fixtures are missing");
  const fixtures = fixtureFiles.map((file) => ({ file, ...JSON.parse(readFileSync(resolve(fixtureDirectory, file), "utf8")) }));
  const fixtureErrors = validateEventFixtureSet(vocabulary, fixtures);
  requireCondition(fixtureErrors.length === 0, `event fixtures:\n- ${fixtureErrors.join("\n- ")}`);

  const expectedDirectory = resolve(ROOT, ".build", "event-fixtures");
  rmSync(expectedDirectory, { recursive: true, force: true });
  mkdirSync(expectedDirectory, { recursive: true });
  const write = (name, value) => {
    const path = resolve(expectedDirectory, `${name}.json`);
    writeFileSync(path, `${JSON.stringify(value)}\n`, "utf8");
    return path;
  };
  const schemaFor = { event: envelopeSchema, impression: impressionSchema };
  const payloads = new Map();
  const accepted = { event: [], impression: [] };
  for (const fixture of fixtures) {
    const path = write(fixture.name, fixture.document);
    if (fixture.valid === false) {
      expectJsonSchemaFailure(
        ["validate", schemaFor[fixture.envelope], path, "--format-assertion"],
        `fixture ${fixture.name} must be rejected by the ${fixture.envelope} envelope but was accepted`,
      );
      continue;
    }
    accepted[fixture.envelope].push(path);
    if (fixture.envelope !== "event") continue;
    const type = vocabulary.event_types.find((entry) => entry.id === fixture.document.event_type);
    const group = payloads.get(type.payload_schema) ?? [];
    group.push(write(`${fixture.name}-payload`, fixture.document.payload));
    payloads.set(type.payload_schema, group);
  }
  for (const [envelope, paths] of Object.entries(accepted)) {
    runJsonSchema(["validate", schemaFor[envelope], ...paths, "--format-assertion"], `a fixture does not satisfy the ${envelope} envelope schema`);
  }
  for (const [reference, paths] of sorted([...payloads.keys()]).map((key) => [key, payloads.get(key)])) {
    const name = reference.slice("#/$defs/".length);
    const payloadSchema = write(`${name}.schema`, { $schema: "https://json-schema.org/draft/2020-12/schema", $ref: reference, $defs: vocabulary.$defs });
    runJsonSchema(["validate", payloadSchema, ...paths, "--format-assertion"], `a fixture payload does not satisfy ${reference}`);
  }
  rmSync(expectedDirectory, { recursive: true, force: true });
  console.log(
    `Verified the event-type vocabulary, both envelope schemas, and ${fixtures.length} conformance fixtures covering ${vocabulary.event_types.length} event types.`,
  );
}

function checkIdentifiers() {
  checkVocabularyDigests("identifiers");
  const base = resolve(ROOT, "taxonomy/identifiers/v1");
  const vocabularySchema = resolve(base, "identifier-types.schema.json");
  const blockSchema = resolve(base, "identifier-block.schema.json");
  const vocabularyPath = resolve(base, "identifier-types.json");
  for (const schema of [vocabularySchema, blockSchema]) {
    runJsonSchema(["metaschema", schema], `${relative(ROOT, schema)} is not a valid 2020-12 schema`);
  }
  runJsonSchema(["validate", vocabularySchema, vocabularyPath, "--format-assertion"], "the identifier vocabulary does not satisfy its schema");
  const vocabulary = JSON.parse(readFileSync(vocabularyPath, "utf8"));
  const errors = validateIdentifierVocabulary(vocabulary);
  requireCondition(errors.length === 0, `identifier vocabulary:\n- ${errors.join("\n- ")}`);
  const fixtures = readFixtures(resolve(base, "fixtures"), "identifier conformance fixtures are missing");
  const fixtureErrors = validateIdentifierFixtureSet(vocabulary, fixtures);
  requireCondition(fixtureErrors.length === 0, `identifier fixtures:\n- ${fixtureErrors.join("\n- ")}`);
  validateExpectedBlocks("identifier-fixtures", blockSchema, fixtures, "a fixture's expected identifiers block does not satisfy the block schema");
  console.log(
    `Verified the identifier vocabulary, its schemas, and ${fixtures.length} conformance fixtures covering ${vocabulary.identifier_types.length} types and ${vocabulary.alias_namespaces.length} alias namespaces.`,
  );
}

function checkCompanyRoles() {
  checkVocabularyDigests("company-roles");
  const base = resolve(ROOT, "taxonomy/company-roles/v1");
  const vocabularySchema = resolve(base, "company-roles.schema.json");
  const blockSchema = resolve(base, "company-block.schema.json");
  const vocabularyPath = resolve(base, "company-roles.json");
  for (const schema of [vocabularySchema, blockSchema]) {
    runJsonSchema(["metaschema", schema], `${relative(ROOT, schema)} is not a valid 2020-12 schema`);
  }
  runJsonSchema(["validate", vocabularySchema, vocabularyPath, "--format-assertion"], "the company-role vocabulary does not satisfy its schema");
  const vocabulary = JSON.parse(readFileSync(vocabularyPath, "utf8"));
  const errors = validateCompanyRoleVocabulary(vocabulary);
  requireCondition(errors.length === 0, `company-role vocabulary:\n- ${errors.join("\n- ")}`);
  const fixtures = readFixtures(resolve(base, "fixtures"), "company-role conformance fixtures are missing");
  const fixtureErrors = validateCompanyFixtureSet(vocabulary, fixtures);
  requireCondition(fixtureErrors.length === 0, `company-role fixtures:\n- ${fixtureErrors.join("\n- ")}`);
  validateExpectedBlocks("company-fixtures", blockSchema, fixtures, "a fixture's expected companies block does not satisfy the block schema");
  console.log(
    `Verified the company-role vocabulary, its schemas, and ${fixtures.length} conformance fixtures covering ${Object.keys(vocabulary.discogs.roles).length} raw roles across ${vocabulary.role_categories.length} categories.`,
  );
}

function readFixtures(directory, message) {
  const files = sorted(readdirSync(directory).filter((name) => name.endsWith(".json")));
  requireCondition(files.length > 0, message);
  return files.map((file) => ({ file, ...JSON.parse(readFileSync(resolve(directory, file), "utf8")) }));
}

function validateExpectedBlocks(name, blockSchema, fixtures, message) {
  const expectedDirectory = resolve(ROOT, ".build", name);
  rmSync(expectedDirectory, { recursive: true, force: true });
  mkdirSync(expectedDirectory, { recursive: true });
  const paths = fixtures.map((fixture) => {
    const path = resolve(expectedDirectory, `${fixture.name}.json`);
    writeFileSync(path, `${JSON.stringify(fixture.expected)}\n`, "utf8");
    return path;
  });
  runJsonSchema(["validate", blockSchema, ...paths, "--format-assertion"], message);
  rmSync(expectedDirectory, { recursive: true, force: true });
}

function checkWorkflow() {
  const workflowPath = resolve(ROOT, ".github/workflows/ci.yml");
  const workflow = readFileSync(workflowPath, "utf8");
  const callerLines = workflow.split("\n").filter((line) => /^\s*(?:-\s+)?uses:\s/.test(line));
  const callers = callerLines.map((line) => /uses:\s+(\S+)/.exec(line)[1]);
  requireCondition(callers.length === 1, "CI must contain exactly one external reusable-workflow reference");
  for (const caller of callers) requireCondition(validateActionReference(caller) === null, validateActionReference(caller));
  requireCondition(validateAutomationPin(callerLines[0]) === null, validateAutomationPin(callerLines[0]));
  for (const marker of [
    "pull_request:",
    "branches: [main]",
    "language: mixed",
    "setup-command: just setup",
    "check-command: just check",
    "coverage-command: just coverage",
    "audit-command: just audit",
    "license-command: just license-check",
    "secret-scan-command: just secret-scan",
    "package-command: just build",
    "install-command: just install-check",
    "coverage-files: coverage/lcov.info",
  ]) requireCondition(workflow.includes(marker), `CI contract marker is missing: ${marker}`);
  for (const forbidden of ["github.actor", "dependabot[bot]", "pull_request_target", "secrets: inherit", "if:"]) {
    requireCondition(!workflow.toLowerCase().includes(forbidden.toLowerCase()), `CI must not contain an actor-specific or broad-credential path: ${forbidden}`);
  }
  const jobs = workflow.split("jobs:\n", 2)[1] ?? "";
  requireCondition((jobs.match(/^  [a-zA-Z0-9_-]+:\s*$/gm) ?? []).length === 1, "CI must expose one caller job on every pull request");

  const dependabot = readFileSync(resolve(ROOT, ".github/dependabot.yml"), "utf8");
  for (const marker of ["package-ecosystem: github-actions", "labels: [dependencies, github-actions]", "interval: weekly"]) {
    requireCondition(dependabot.includes(marker), `Dependabot contract marker is missing: ${marker}`);
  }
  console.log("Verified immutable CI and identical Dependabot pull-request coverage.");
}

function checkAssets() {
  const entries = readFileSync(resolve(ROOT, "brand/assets.sha256"), "utf8").trim().split("\n");
  requireCondition(entries.length === BRAND_OUTPUTS, `brand checksum manifest must cover exactly ${BRAND_OUTPUTS} outputs`);
  const seen = new Set();
  for (const entry of entries) {
    const match = entry.match(/^([a-f0-9]{64})  (brand\/assets\/[a-z0-9.-]+)$/);
    requireCondition(match, `invalid brand checksum entry: ${entry}`);
    const [, expected, path] = match;
    requireCondition(!seen.has(path), `duplicate brand checksum path: ${path}`);
    seen.add(path);
    const actual = sha256(readFileSync(resolve(ROOT, path)));
    requireCondition(actual === expected, `${path} differs from the reviewed infra-source output`);
  }
  console.log(`Verified byte identity of ${BRAND_OUTPUTS} reviewed brand outputs.`);
  for (const [path, expected] of Object.entries(BRAND_FONT_SHA256)) {
    requireCondition(sha256(readFileSync(resolve(ROOT, path))) === expected, `${path} differs from its recorded upstream provenance`);
  }
  console.log("Verified the brand font and its license against recorded upstream provenance.");
  const stateErrors = validateStateTokens(JSON.parse(readFileSync(resolve(ROOT, "brand/tokens.json"), "utf8")));
  requireCondition(stateErrors.length === 0, `Strata state tokens are invalid:\n${stateErrors.join("\n")}`);
  const accentErrors = validateAccentTokens(JSON.parse(readFileSync(resolve(ROOT, "brand/tokens.json"), "utf8")));
  requireCondition(accentErrors.length === 0, `Accent shade tokens are invalid:\n${accentErrors.join("\n")}`);
  console.log("Verified accent shade tokens: brass 700/tint on dark, oxblood 700/tint on light.");
  console.log("Verified Strata state tokens: distinct from entity-type colors, AA contrast in both themes.");
}

function checkLicense() {
  const licenseHash = sha256(readFileSync(resolve(ROOT, "LICENSE")));
  requireCondition(licenseHash === MIT_SHA256, "LICENSE must remain the unmodified approved MIT text");
  const notice = readFileSync(resolve(ROOT, "NOTICE"), "utf8");
  requireCondition(/MIT License/.test(notice) && /does not grant trademark rights/i.test(notice), "NOTICE must retain the copyright/trademark boundary");
  for (const path of ["Justfile", "brand/font.mjs", "brand/mark.mjs", "brand/raster.mjs", "brand/render.mjs", "scripts/brand-consumers.mjs", "scripts/brand-consumers.test.mjs", "scripts/brand-font.test.mjs", "scripts/brand-guide.test.mjs", "scripts/brand-tokens.mjs", "scripts/brand-tokens.test.mjs", "scripts/build.mjs", "scripts/check-governance.mjs", "scripts/check-recipes.mjs", "scripts/check-recipes.test.mjs", "scripts/check-secrets.sh", "scripts/contract-manifests.mjs", "scripts/contract-manifests.test.mjs", "scripts/media-mapper.mjs", "scripts/publication-readiness.mjs", "scripts/tooling.mjs", "scripts/validate.mjs", "scripts/validate.test.mjs", "scripts/validation-policy.mjs", "scripts/vocabulary-digests.mjs", "scripts/vocabulary-golden.test.mjs"]) {
    requireCondition(readFileSync(resolve(ROOT, path), "utf8").includes("SPDX-License-Identifier: MIT"), `${path} is missing MIT license metadata`);
  }
  console.log("Verified MIT license metadata and the separate trademark boundary.");
}

function checkDependencies() {
  const mise = readFileSync(resolve(ROOT, ".mise.toml"), "utf8");
  for (const marker of ['gitleaks = "8.30.1"', 'jsonschema = "16.8.0"', 'just = "1.57.0"', 'node = "24.20.0"', '"aqua:linebender/resvg" = "0.51.0"', 'trufflehog = "3.97.1"']) {
    requireCondition(mise.includes(marker), `tool pin is missing: ${marker}`);
  }
  // resvg renders the brand's PNG and ICO outputs, so CI and contributors must run the same
  // binary: mise.lock records its download checksum on every platform resvg publishes.
  const lock = readFileSync(resolve(ROOT, "mise.lock"), "utf8");
  const resvg = lock.split(/^\[\[tools\./m).find((section) => section.startsWith('"aqua:linebender/resvg"]]')) ?? "";
  requireCondition(/^version = "0\.51\.0"$/m.test(resvg), "mise.lock must lock aqua:linebender/resvg 0.51.0");
  for (const platform of ["linux-x64", "macos-arm64", "macos-x64"]) {
    requireCondition(new RegExp(`platforms\\.${platform}"\\]\\nchecksum = "sha256:[a-f0-9]{64}"`).test(resvg), `mise.lock must record resvg's sha256 for ${platform}`);
  }
  for (const path of ["package.json", "package-lock.json", "pyproject.toml", "uv.lock", "Cargo.toml", "Cargo.lock"]) {
    requireCondition(!existsSync(resolve(ROOT, path)), `unexpected dependency manifest requires an audit policy: ${path}`);
  }
  // The root claim covers the root only. Every other dependency file in the tracked tree must be
  // archived spike evidence under docs/spikes/, and the docs must say that the gate skips it.
  const inventory = inventoryDependencyFiles(
    trackedFiles().map((path) => relative(ROOT, path).split(sep).join("/")),
    (path) => readFileSync(resolve(ROOT, path), "utf8"),
  );
  const boundaryErrors = validateDependencyBoundary(inventory);
  requireCondition(boundaryErrors.length === 0, `dependency boundary:\n- ${boundaryErrors.join("\n- ")}`);
  const documentErrors = validateSpikeEvidenceDocuments(
    Object.fromEntries(SPIKE_EVIDENCE_DOCUMENTS.map((path) => [path, readFileSync(resolve(ROOT, path), "utf8")])),
  );
  requireCondition(documentErrors.length === 0, `spike evidence documents:\n- ${documentErrors.join("\n- ")}`);
  console.log("Verified that the repository root's tools have zero third-party dependencies: mise pins every tool, and no package manifest sits at the root.");
  for (const line of describeSpikeEvidence(inventory)) console.log(line);
}

function checkControlBytes() {
  const errors = validateControlBytes(ROOT);
  requireCondition(errors.length === 0, `control bytes in tracked text files:\n- ${errors.join("\n- ")}`);
  console.log("Verified that no tracked text file holds a NUL or other C0 control byte besides tab, LF and CR.");
}

function checkPublicSafety() {
  for (const path of trackedFiles()) {
    const content = readFileSync(path, "utf8");
    const issues = findExposureIssues(content);
    requireCondition(issues.length === 0, `${relative(ROOT, path)} contains prohibited public-boundary material: ${issues.join(", ")}`);
  }
  console.log("Verified the repository's public-content boundary.");
}

function checkDocumentationIndex() {
  const names = (directory, keep) => readdirSync(resolve(ROOT, directory), { withFileTypes: true }).filter(keep).map((entry) => entry.name).sort();
  const errors = validateDocumentationIndex({
    docsReadme: readFileSync(resolve(ROOT, "docs/README.md"), "utf8"),
    readme: readFileSync(resolve(ROOT, "README.md"), "utf8"),
    adrFiles: names("docs/adr", (entry) => entry.isFile() && entry.name.endsWith(".md")),
    spikeDirectories: names("docs/spikes", (entry) => entry.isDirectory()),
    topLevelDirectories: trackedTopLevelDirectories(),
  });
  requireCondition(errors.length === 0, `documentation index:\n- ${errors.join("\n- ")}`);
  console.log("Verified that docs/README.md links every ADR and spike and README.md has a row for every top-level directory.");
}

// Tracked directories only: untracked and ignored local directories (coverage/, node_modules/) are not repository content.
function trackedTopLevelDirectories() {
  return [...new Set(trackedFiles().map((path) => relative(ROOT, path)).filter((path) => path.includes(sep)).map((path) => path.split(sep)[0]))]
    .filter((name) => !name.startsWith("."))
    .sort();
}

function checkPolicy() {
  checkRequiredFiles();
  checkWorkflow();
  checkPublicSafety();
  checkControlBytes();
  const decision = readFileSync(resolve(ROOT, "docs/adr/0006-opentelemetry-metrics.md"), "utf8");
  const decisionErrors = validateTelemetryDecision(decision);
  requireCondition(decisionErrors.length === 0, `telemetry decision contract:\n- ${decisionErrors.join("\n- ")}`);
  const verification = JSON.parse(readFileSync(resolve(ROOT, "verification/organization-wide-v1.json"), "utf8"));
  const effectiveness = JSON.parse(readFileSync(resolve(ROOT, "verification/portfolio-effectiveness-v1.json"), "utf8"));
  const repowise = JSON.parse(readFileSync(resolve(ROOT, "verification/repowise-defect-risk-v1.json"), "utf8"));
  const rollout = JSON.parse(readFileSync(resolve(ROOT, "verification/shared-delivery-rollout-v1.json"), "utf8"));
  const targetedProtocol = JSON.parse(readFileSync(resolve(ROOT, "verification/targeted-defect-audit-protocol-v1.json"), "utf8"));
  const targetedAudit = JSON.parse(readFileSync(resolve(ROOT, "verification/targeted-defect-audit-v1.json"), "utf8"));
  const catalog = JSON.parse(readFileSync(resolve(ROOT, "catalog/repositories.json"), "utf8"));
  const additions = JSON.parse(readFileSync(resolve(ROOT, "verification/repository-additions-v1.json"), "utf8"));
  const additionErrors = validateRepositoryAdditions(additions, verification, catalog);
  const verificationErrors = validateOrganizationVerification(verification, catalog, additions);
  const effectivenessErrors = validatePortfolioEffectiveness(effectiveness, rollout, repowise, targetedAudit);
  const repowiseErrors = validateRepowiseDefectRisk(repowise);
  const rolloutErrors = validateSharedDeliveryRollout(rollout);
  const targetedAuditErrors = validateTargetedDefectAudit(targetedAudit, targetedProtocol);
  requireCondition(additionErrors.length === 0, `repository additions contract:\n- ${additionErrors.join("\n- ")}`);
  requireCondition(verificationErrors.length === 0, `organization verification contract:\n- ${verificationErrors.join("\n- ")}`);
  requireCondition(effectivenessErrors.length === 0, `portfolio effectiveness contract:\n- ${effectivenessErrors.join("\n- ")}`);
  requireCondition(repowiseErrors.length === 0, `Repowise defect-risk contract:\n- ${repowiseErrors.join("\n- ")}`);
  requireCondition(rolloutErrors.length === 0, `shared-delivery rollout contract:\n- ${rolloutErrors.join("\n- ")}`);
  requireCondition(targetedAuditErrors.length === 0, `targeted defect audit contract:\n- ${targetedAuditErrors.join("\n- ")}`);
  requireCondition(
    targetedAudit.protocol.sha256 === sha256(readFileSync(resolve(ROOT, targetedAudit.protocol.path))),
    "the frozen targeted defect audit protocol changed after inspection began",
  );
  for (const record of targetedAudit.historical_records) {
    requireCondition(
      record.sha256 === sha256(readFileSync(resolve(ROOT, record.path))),
      `historical evidence changed after the targeted defect audit: ${record.path}`,
    );
  }
  for (const record of effectiveness.source_records) {
    requireCondition(
      record.sha256 === sha256(readFileSync(resolve(ROOT, record.path))),
      `source evidence changed after the portfolio effectiveness verdict: ${record.path}`,
    );
  }
  for (const record of repowise.historical_records) {
    requireCondition(
      record.sha256 === sha256(readFileSync(resolve(ROOT, record.path))),
      `historical evidence changed after the Repowise audit: ${record.path}`,
    );
  }
  requireCondition(
    rollout.historical_baseline.machine_record.sha256 === sha256(readFileSync(resolve(ROOT, "verification/organization-wide-v1.json"))),
    "the 2026-09-13 machine-readable verification changed after the rollout audit",
  );
  requireCondition(
    rollout.historical_baseline.narrative.sha256 === sha256(readFileSync(resolve(ROOT, "docs/audits/organization-wide-verification-2026-09-13.md"))),
    "the 2026-09-13 narrative verification changed after the rollout audit",
  );
  console.log("Verified the amended telemetry decision contract.");
  console.log("Verified the versioned organization-wide verification matrix and its dated repository additions.");
  console.log("Verified the versioned Repowise defect-risk evidence.");
  console.log("Verified the versioned shared-delivery rollout attestation.");
  console.log("Verified the frozen protocol and versioned targeted defect audit.");
  console.log("Verified the final portfolio effectiveness verdict and preserved evidence.");
}

function run(mode) {
  const checks = {
    "--assets": checkAssets,
    "--catalog": checkCatalog,
    "--company-roles": checkCompanyRoles,
    "--control-bytes": checkControlBytes,
    "--dependencies": checkDependencies,
    "--events": checkEvents,
    "--identifiers": checkIdentifiers,
    "--index": checkDocumentationIndex,
    "--identity": checkIdentity,
    "--license": checkLicense,
    "--links": checkLinks,
    "--policy": checkPolicy,
    "--taxonomy": checkTaxonomy,
  };
  requireCondition(mode in checks, `unknown validation mode: ${mode}`);
  checks[mode]();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) runGate(() => run(process.argv[2] ?? "--policy"));
