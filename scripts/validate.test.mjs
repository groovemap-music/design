// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  EXPECTED_REPOSITORY_COUNT,
  REPOSITORY_COUNT_DOCUMENTS,
  extractLinks,
  findExposureIssues,
  findRepositoryCountClaims,
  validateActionReference,
  validateAutomationPin,
  detectLicenseId,
  parseCopyleftRepositories,
  validateCanonicalCatalog,
  validateCatalogContract,
  validateCatalogLicenses,
  validateDocumentationIndex,
  validateDesignCatalogEntry,
  validateFixtureSet,
  validateOrganizationVerification,
  validatePortfolioEffectiveness,
  validateRepositoryAdditions,
  validateRepositoryCountClaims,
  validateRepowiseDefectRisk,
  validateSharedDeliveryRollout,
  validateTargetedDefectAudit,
  validateTelemetryDecision,
  validateVocabularyConsumerEdges,
  trackedFileLanguage,
  readmeVocabularyConsumers,
} from "./validation-policy.mjs";
import { trackedFiles, validateCatalogContract as validateCatalogContractEntry } from "./validate.mjs";

import schema from "../catalog/repositories.schema.json" with { type: "json" };
import fixture from "../fixtures/catalog-valid.json" with { type: "json" };
import catalog from "../catalog/repositories.json" with { type: "json" };
import organizationVerification from "../verification/organization-wide-v1.json" with { type: "json" };
import repositoryAdditions from "../verification/repository-additions-v1.json" with { type: "json" };
import portfolioEffectiveness from "../verification/portfolio-effectiveness-v1.json" with { type: "json" };
import repowiseDefectRisk from "../verification/repowise-defect-risk-v1.json" with { type: "json" };
import sharedDeliveryRollout from "../verification/shared-delivery-rollout-v1.json" with { type: "json" };
import targetedAuditProtocol from "../verification/targeted-defect-audit-protocol-v1.json" with { type: "json" };
import targetedAudit from "../verification/targeted-defect-audit-v1.json" with { type: "json" };

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = resolve(root, "catalog/repositories.schema.json");

function validateInstance(instance) {
  const directory = mkdtempSync(join(tmpdir(), "groovemap-catalog-test-"));
  const instancePath = join(directory, "instance.json");
  writeFileSync(instancePath, `${JSON.stringify(instance)}\n`, "utf8");
  try {
    return spawnSync("jsonschema", ["validate", schemaPath, instancePath, "--format-assertion"], {
      cwd: root,
      encoding: "utf8",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function mutate(mutator) {
  const instance = structuredClone(fixture);
  mutator(instance, instance.repositories[0]);
  return instance;
}

test("extractLinks returns local and remote Markdown targets", () => {
  assert.deepEqual(extractLinks("[local](docs/README.md) and ![remote](https://example.com/a.svg)"), [
    "docs/README.md",
    "https://example.com/a.svg",
  ]);
});

test("validateActionReference requires an immutable external revision", () => {
  assert.equal(validateActionReference("./.github/actions/local"), null);
  assert.equal(validateActionReference("owner/repo/action@0123456789abcdef0123456789abcdef01234567"), null);
  assert.match(validateActionReference("owner/repo/action@main"), /full commit/);
});

test("validateAutomationPin accepts a Dependabot-style bump and refuses unversioned pins", () => {
  const workflow = "groovemap-music/automation/.github/workflows/reusable-ci.yml";
  const sha = "8e00573c94eac5e4f9a5cad6b989b51f6572fde5";
  const bumped = "0123456789abcdef0123456789abcdef01234567";
  assert.equal(validateAutomationPin(`    uses: ${workflow}@${sha} # v0.1.0`), null);
  assert.equal(validateAutomationPin(`    uses: ${workflow}@${bumped} # v0.2.3`), null);
  assert.match(validateAutomationPin(`    uses: ${workflow}@${sha}`), /release comment/);
  assert.match(validateAutomationPin(`    uses: ${workflow}@${sha} # main`), /release comment/);
  assert.match(validateAutomationPin(`    uses: ${workflow}@8e00573 # v0.1.0`), /full 40-character/);
  assert.match(validateAutomationPin(`    uses: ${workflow}@main # v0.1.0`), /full 40-character/);
  assert.match(validateAutomationPin(`    uses: other/repo/.github/workflows/x.yml@${sha} # v0.1.0`), /must call/);
});

test("findExposureIssues detects private-boundary material without storing it", () => {
  assert.deepEqual(findExposureIssues(["/", "Users", "/operator/file"].join("")), ["host-local-path"]);
  assert.deepEqual(findExposureIssues("ordinary public design text"), []);
});

test("validation input is the tracked publishable source tree", () => {
  const files = trackedFiles();
  assert.ok(files.includes(resolve(root, "scripts/validate.mjs")));
  assert.equal(files.some((path) => path.includes("/.beads/")), false);
  assert.equal(files.some((path) => path.includes("/.build/")), false);
});

test("publication handoff implementation is local and non-mutating", () => {
  const handoff = readFileSync(resolve(root, "scripts/publication-handoff.mjs"), "utf8");
  const script = readFileSync(resolve(root, "scripts/publication-readiness.mjs"), "utf8");
  assert.match(handoff, /publication_action_performed: false/);
  assert.match(handoff, /catalog_schema_version: catalog\.schema_version/);
  assert.match(handoff, /catalog_source_repositories: CATALOG_SOURCE_REPOSITORIES/);
  assert.match(script, /git\("status", "--porcelain"/);
  for (const forbidden of ["gh ", "tofu ", "git push", "visibility", "fetch(", "https.request"]) {
    assert.equal(`${handoff}${script}`.includes(forbidden), false, `publication handoff contains forbidden operation: ${forbidden}`);
  }
});

test("repository policy leaves canonical asset verification to the brand capability", () => {
  const result = spawnSync(process.execPath, ["scripts/validate.mjs", "--policy"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /byte identity/);
  assert.match(result.stdout, /immutable CI/);
  assert.match(result.stdout, /public-content boundary/);
});

test("catalog schema retains the exact public field boundary", () => {
  assert.deepEqual(validateCatalogContract(schema), []);
  assert.equal(validateCatalogContractEntry, validateCatalogContract);
});

test("canonical catalog contains the exact repository set and decided deployment ownership", () => {
  assert.deepEqual(validateCanonicalCatalog(catalog), []);
  assert.equal(catalog.repositories.length, 22);
  assert.equal(catalog.repositories.filter((repository) => repository.publication_status === "public").length, 20);
  assert.deepEqual(
    catalog.repositories.filter((repository) => repository.publication_status === "private").map((repository) => repository.name),
    ["infra", "planning-archive"],
  );
  assert.equal(catalog.repositories.some((repository) => repository.name === "catalog-ingestion"), false);
  for (const producer of ["discogs-ingestion", "musicbrainz-ingestion"]) {
    const repository = catalog.repositories.find((candidate) => candidate.name === producer);
    assert.ok(repository.relationships.some((relationship) => relationship.repository === "deployment" && relationship.kind === "deployed-by"));
  }
  const mcpServer = catalog.repositories.find((repository) => repository.name === "mcp-server");
  assert.match(mcpServer.description, /^Client-run /);
  assert.equal(mcpServer.relationships.some((relationship) => relationship.repository === "deployment"), false);
});

test("repository counts stated in current-state prose match the catalog", () => {
  assert.equal(EXPECTED_REPOSITORY_COUNT, catalog.repositories.length);
  for (const document of REPOSITORY_COUNT_DOCUMENTS) {
    const markdown = readFileSync(resolve(root, document), "utf8");
    assert.ok(findRepositoryCountClaims(markdown).length > 0, `${document} states no repository count the check can see`);
    assert.deepEqual(validateRepositoryCountClaims(markdown, catalog, document), []);
  }
});

test("repository count check rejects the stale prose that predated the postgres addition", () => {
  const stale = [
    "the public map of all 21 organization repositories: 19 public repositories plus the private `infra`",
    "The current 19-public/2-private visibility state is established.",
    "map of GrooveMap's\n21 repositories. As of 2026-09-12, 19 are public and the `infra`",
    "That gate verifies local links, the canonical 21-repository catalog and its closed schema.",
  ].join("\n");
  const errors = validateRepositoryCountClaims(stale, catalog, "stale.md");
  assert.deepEqual(errors, [
    'stale.md:1: "21 organization repositories" states 21 repositories; the catalog holds 22',
    'stale.md:1: "19 public" states 19 public repositories; the catalog holds 20',
    'stale.md:2: "19-public" states 19 public repositories; the catalog holds 20',
    'stale.md:4: "21 repositories" states 21 repositories; the catalog holds 22',
    'stale.md:4: "19 are public" states 19 public repositories; the catalog holds 20',
    'stale.md:5: "21-repository" states 21 repositories; the catalog holds 22',
  ]);
  assert.match(validateRepositoryCountClaims("all 99 organization repositories", catalog, "README.md").join("\n"), /states 99 repositories; the catalog holds 22/);
  assert.match(validateRepositoryCountClaims("Twenty-one repositories, nineteen are public", catalog, "x.md").join("\n"), /states 21 repositories.*\n.*states 19 public/);
});

test("repository count check follows the catalog rather than a fixed number", () => {
  const promoted = structuredClone(catalog);
  promoted.repositories.find((repository) => repository.name === "planning-archive").publication_status = "public";
  assert.deepEqual(validateRepositoryCountClaims("22 repositories: 21 public and 1 private", promoted, "x.md"), []);
  assert.equal(validateRepositoryCountClaims("The current 20-public/2-private state", promoted, "x.md").length, 2);
});

test("repository count claims ignore dates, versions, and ADR numbers", () => {
  assert.deepEqual(findRepositoryCountClaims("JSON Schema 2020-12 public catalog, v1.2 public, ADR 0001-repository-ownership, someone repository"), []);
  assert.deepEqual(findRepositoryCountClaims("Two private and\ntwenty-two\nrepositories"), [
    { line: 1, text: "Two private", kind: "private", count: 2 },
    { line: 2, text: "twenty-two repositories", kind: "total", count: 22 },
  ]);
});

test("canonical catalog rejects stale publication state and cross-source producer coordination", () => {
  const stalePublication = structuredClone(catalog);
  stalePublication.repositories.find((repository) => repository.name === "design").publication_status = "preparing";
  assert.match(validateCanonicalCatalog(stalePublication).join("\n"), /design must record its current public publication state/);

  const coordinatedSources = structuredClone(catalog);
  coordinatedSources.repositories.find((repository) => repository.name === "musicbrainz-ingestion").relationships.push({
    repository: "discogs-ingestion",
    kind: "coordinates-after",
  });
  assert.match(validateCanonicalCatalog(coordinatedSources).join("\n"), /musicbrainz-ingestion must remain independent/);
});

const vocabularyReadmes = Object.fromEntries(
  VENDORED_VOCABULARIES.map((family) => [family.name, { source: family.readme, markdown: readFileSync(resolve(root, family.readme), "utf8") }]),
);
const changelog = readFileSync(resolve(root, "CHANGELOG.md"), "utf8");
const trackedPaths = trackedFiles().map((path) => path.slice(root.length + 1).split("\\").join("/"));
const repositoryIn = (document, name) => document.repositories.find((repository) => repository.name === name);
const withoutVocabularyEdges = (document) => {
  const copy = structuredClone(document);
  for (const repository of copy.repositories) {
    repository.relationships = repository.relationships.filter(
      (relationship) => !["vendors-vocabulary-from", "provides-vocabulary-to"].includes(relationship.kind),
    );
  }
  return copy;
};

test("every repository a vocabulary README names as vendoring it has a catalog edge to design", () => {
  assert.deepEqual(validateVocabularyConsumerEdges(catalog, vocabularyReadmes, changelog), []);
  assert.deepEqual(readmeVocabularyConsumers(vocabularyReadmes.media.markdown, "media").consumers, ["discogs-ingestion", "musicbrainz-ingestion", "python-libraries"]);
  assert.deepEqual(readmeVocabularyConsumers(vocabularyReadmes["company-roles"].markdown, "company-roles").consumers, ["discogs-ingestion", "python-libraries"]);
  assert.deepEqual(readmeVocabularyConsumers(vocabularyReadmes.events.markdown, "events").consumers, ["python-libraries"]);
  for (const consumer of ["discogs-ingestion", "musicbrainz-ingestion", "python-libraries"]) {
    assert.ok(repositoryIn(catalog, consumer).relationships.some((edge) => edge.repository === "design" && edge.kind === "vendors-vocabulary-from"));
  }
});

test("vocabulary edge check fails on the catalog as it stood before the edges", () => {
  const errors = validateVocabularyConsumerEdges(withoutVocabularyEdges(catalog), vocabularyReadmes, changelog).join("\n");
  for (const consumer of ["discogs-ingestion", "musicbrainz-ingestion", "python-libraries"]) {
    assert.match(errors, new RegExp(`${consumer} vendors the .* but has no vendors-vocabulary-from design relationship`));
    assert.match(errors, new RegExp(`design has no provides-vocabulary-to ${consumer} relationship`));
  }
});

test("vocabulary edge check follows the READMEs: a new consumer needs an edge and a stale edge fails", () => {
  const added = structuredClone(vocabularyReadmes);
  added.identity.markdown = added.identity.markdown
    .replace("into `python-libraries`, whose", "into `python-libraries` and `catalog-api`, whose")
    .replace("The source record in `python-libraries`", "The source records in `python-libraries` and `catalog-api`");
  const addedErrors = validateVocabularyConsumerEdges(catalog, added).join("\n");
  assert.match(addedErrors, /catalog-api vendors the identity vocabulary but has no vendors-vocabulary-from design relationship/);

  const stale = structuredClone(catalog);
  repositoryIn(stale, "analytics-engine").relationships.push({ repository: "design", kind: "vendors-vocabulary-from" });
  assert.match(
    validateVocabularyConsumerEdges(stale, vocabularyReadmes).join("\n"),
    /analytics-engine has a vendors-vocabulary-from design relationship that no Design vocabulary README backs/,
  );

  const unknown = structuredClone(vocabularyReadmes);
  unknown.media.markdown = unknown.media.markdown.replaceAll("`python-libraries`", "`python-library`");
  assert.match(validateVocabularyConsumerEdges(catalog, unknown).join("\n"), /names python-library as vendoring it, but the catalog has no such repository/);
});

test("a vocabulary README's vendoring rule, promotion record, and the CHANGELOG index must agree", () => {
  const disagreeing = structuredClone(vocabularyReadmes);
  disagreeing["company-roles"].markdown = disagreeing["company-roles"].markdown.replace(
    "The source records in `discogs-ingestion` and `python-libraries`",
    "The source records in `discogs-ingestion`, `musicbrainz-ingestion`, and `python-libraries`",
  );
  assert.match(
    validateVocabularyConsumerEdges(catalog, disagreeing).join("\n"),
    /company-roles\/README.md: the vendoring rule names discogs-ingestion, python-libraries but the promotion record names discogs-ingestion, musicbrainz-ingestion, python-libraries/,
  );
  const reworded = structuredClone(vocabularyReadmes);
  reworded.media.markdown = reworded.media.markdown.replace("vendored verbatim, byte for byte, into", "copied into");
  assert.match(validateVocabularyConsumerEdges(catalog, reworded).join("\n"), /media\/README.md: the vendoring rule names no vendoring repository the check can read/);
  const staleIndex = changelog.replace("| `identity` | [`taxonomy/identity/v1/contract.sha256`](taxonomy/identity/v1/contract.sha256) | `python-libraries` |",
    "| `identity` | [`taxonomy/identity/v1/contract.sha256`](taxonomy/identity/v1/contract.sha256) | `catalog-api`, `python-libraries` |");
  assert.notEqual(staleIndex, changelog);
  assert.match(validateVocabularyConsumerEdges(catalog, vocabularyReadmes, staleIndex).join("\n"), /the identity contract index names catalog-api, python-libraries/);
});

test("design's catalog entry matches the repository's tracked file types and taxonomy families", () => {
  assert.deepEqual(validateDesignCatalogEntry(catalog, trackedPaths, false), []);
  const before = structuredClone(catalog);
  Object.assign(repositoryIn(before, "design"), {
    languages: ["CSS", "JavaScript", "JSON", "SVG"],
    release_units: ["brand asset package", "canonical media taxonomy", "public architecture documentation"],
  });
  const errors = validateDesignCatalogEntry(before, trackedPaths, false).join("\n");
  assert.match(errors, /design's catalog languages omit Python, which .*\.py is written in/);
  assert.match(errors, /design's catalog languages omit HTML, which .*\.html is written in/);
  assert.match(errors, /design's catalog languages omit Shell/);
  for (const unit of ["canonical identity vocabulary", "canonical event vocabulary", "canonical identifier vocabulary", "canonical company-role vocabulary"]) {
    assert.ok(errors.includes(`design's catalog release units omit "${unit}"`), unit);
  }

  const extra = structuredClone(catalog);
  repositoryIn(extra, "design").languages = [...repositoryIn(extra, "design").languages, "Rust"].sort((left, right) => left.localeCompare(right));
  assert.match(validateDesignCatalogEntry(extra, trackedPaths, false).join("\n"), /design's catalog languages list Rust, but no tracked file is written in it/);
  assert.match(validateDesignCatalogEntry(catalog, [...trackedPaths, "scripts/new.rs"], false).join("\n"), /scripts\/new\.rs: no catalog language is decided for this file type/);
  assert.match(validateDesignCatalogEntry(catalog, [...trackedPaths, "taxonomy/genres/README.md"], false).join("\n"), /taxonomy\/genres\/ has no design release unit/);
});

test("the catalog's words about the tag lookup follow its publishable flag", () => {
  const unit = "MusicBrainz tag-to-genre lookup";
  const edited = (change) => {
    const copy = structuredClone(catalog);
    change(repositoryIn(copy, "design"));
    return copy;
  };
  const withUnit = edited((design) => design.release_units.push(unit));
  assert.match(validateDesignCatalogEntry(withUnit, trackedPaths, false).join("\n"), /release units list "MusicBrainz tag-to-genre lookup", but the lookup has publishable: false/);
  for (const words of ["Maintain the reviewed MusicBrainz tag-to-genre lookup", "Maintain the MusicBrainz tag-to-genre lookup", "Maintain the tag lookup"]) {
    const undrafted = edited((design) => design.responsibilities.push(words));
    assert.match(validateDesignCatalogEntry(undrafted, trackedPaths, false).join("\n"), /but the lookup has publishable: false; call it a draft/, words);
  }
  // Once publishable, today's draft words and the missing release unit are the errors.
  const published = validateDesignCatalogEntry(catalog, trackedPaths, true).join("\n");
  assert.match(published, /release units omit "MusicBrainz tag-to-genre lookup"/);
  assert.match(published, /but the lookup has publishable: true/);
  const promoted = edited((design) => {
    design.release_units.push(unit);
    design.description = design.description.replace("a draft MusicBrainz", "the MusicBrainz");
    design.responsibilities = design.responsibilities.map((text) => text.replace("the draft MusicBrainz", "the MusicBrainz"));
  });
  assert.deepEqual(validateDesignCatalogEntry(promoted, trackedPaths, true), []);
});

test("tracked file languages follow the extension, the rendered type of a template, and known names", () => {
  assert.equal(trackedFileLanguage("brand/templates/banner.svg.tmpl"), "SVG");
  assert.equal(trackedFileLanguage("scripts/validate.mjs"), "JavaScript");
  assert.equal(trackedFileLanguage("services/api/Dockerfile"), "Dockerfile");
  assert.equal(trackedFileLanguage("Justfile"), "Just");
  assert.equal(trackedFileLanguage(".mise.toml"), "TOML");
  assert.equal(trackedFileLanguage("brand/assets/site.webmanifest"), "JSON");
  assert.equal(trackedFileLanguage(".gitignore"), null);
  assert.equal(trackedFileLanguage("brand/assets/mark.png"), null);
  assert.equal(trackedFileLanguage("mise.lock"), null);
  assert.equal(trackedFileLanguage("tool.rs"), undefined);
});

test("organization verification pins the final repository and diagram evidence", () => {
  assert.deepEqual(validateOrganizationVerification(organizationVerification, catalog, repositoryAdditions), []);

  const mutableRevision = structuredClone(organizationVerification);
  mutableRevision.repositories[0].revision = "main";
  assert.ok(validateOrganizationVerification(mutableRevision, catalog, repositoryAdditions).some((error) => /full commit/.test(error)));

  const expandedPrivateEvidence = structuredClone(organizationVerification);
  expandedPrivateEvidence.repositories.find((repository) => repository.name === "infra").tree = "a".repeat(40);
  assert.ok(validateOrganizationVerification(expandedPrivateEvidence, catalog, repositoryAdditions).some((error) => /private evidence must remain/.test(error)));

  const missingDiagram = structuredClone(organizationVerification);
  missingDiagram.diagram_audit.maintained_mermaid -= 1;
  assert.ok(validateOrganizationVerification(missingDiagram, catalog, repositoryAdditions).some((error) => /94 \+ 6 Mermaid baseline/.test(error)));

  // The sealed 2026-09-13 matrix must not gain a row for a repository that did not exist then.
  assert.ok(
    validateOrganizationVerification(organizationVerification, catalog).some((error) => /repository order/.test(error)),
    "without the dated additions, the sealed matrix must not cover postgres",
  );
  const backfilled = structuredClone(organizationVerification);
  backfilled.repositories.push({ ...repositoryAdditions.repositories[0] });
  assert.ok(validateOrganizationVerification(backfilled, catalog, repositoryAdditions).some((error) => /repository order/.test(error)));
});

test("repository additions cover exactly the catalog repositories outside the sealed matrix", () => {
  assert.deepEqual(validateRepositoryAdditions(repositoryAdditions, organizationVerification, catalog), []);
  assert.deepEqual(repositoryAdditions.repositories.map((addition) => addition.name), ["postgres"]);

  const uncovered = structuredClone(repositoryAdditions);
  uncovered.repositories = [];
  assert.ok(validateRepositoryAdditions(uncovered, organizationVerification, catalog).some((error) => /postgres has no reviewed evidence/.test(error)));

  const sealedRepository = structuredClone(repositoryAdditions);
  sealedRepository.repositories.push({ ...sealedRepository.repositories[0], name: "design" });
  assert.ok(validateRepositoryAdditions(sealedRepository, organizationVerification, catalog).some((error) => /already covered by the sealed matrix/.test(error)));

  const backfilledMatrix = structuredClone(organizationVerification);
  backfilledMatrix.repositories.push({ name: "postgres" });
  assert.ok(validateRepositoryAdditions(repositoryAdditions, backfilledMatrix, catalog).some((error) => /already covered by the sealed matrix/.test(error)));

  for (const reviewedOn of ["2026-09-13", "2026-09-01"]) {
    const earlier = structuredClone(repositoryAdditions);
    earlier.repositories[0].reviewed_on = reviewedOn;
    assert.ok(validateRepositoryAdditions(earlier, organizationVerification, catalog).some((error) => /reviewed after the sealed matrix/.test(error)), reviewedOn);
  }

  const unknown = structuredClone(repositoryAdditions);
  unknown.repositories.push({ ...unknown.repositories[0], name: "not-a-repository" });
  assert.ok(validateRepositoryAdditions(unknown, organizationVerification, catalog).some((error) => /absent from the catalog/.test(error)));

  const duplicated = structuredClone(repositoryAdditions);
  duplicated.repositories.push({ ...duplicated.repositories[0] });
  assert.ok(validateRepositoryAdditions(duplicated, organizationVerification, catalog).some((error) => /more than once/.test(error)));

  const mutableRevision = structuredClone(repositoryAdditions);
  mutableRevision.repositories[0].revision = "main";
  assert.ok(validateRepositoryAdditions(mutableRevision, organizationVerification, catalog).some((error) => /full commit/.test(error)));

  const missingTree = structuredClone(repositoryAdditions);
  missingTree.repositories[0].tree = "";
  assert.ok(validateRepositoryAdditions(missingTree, organizationVerification, catalog).some((error) => /exact-tree evidence is missing/.test(error)));

  const failedVerdict = structuredClone(repositoryAdditions);
  failedVerdict.repositories[0].verdict = "fail";
  assert.ok(validateRepositoryAdditions(failedVerdict, organizationVerification, catalog).some((error) => /verdict must be pass/.test(error)));

  const missingBasis = structuredClone(repositoryAdditions);
  missingBasis.repositories[0].basis = " ";
  assert.ok(validateRepositoryAdditions(missingBasis, organizationVerification, catalog).some((error) => /basis is missing/.test(error)));

  const extraField = structuredClone(repositoryAdditions);
  extraField.repositories[0].owner = "someone";
  assert.ok(validateRepositoryAdditions(extraField, organizationVerification, catalog).some((error) => /must carry exactly/.test(error)));

  const wrongSchema = structuredClone(repositoryAdditions);
  wrongSchema.schema_version = 2;
  assert.ok(validateRepositoryAdditions(wrongSchema, organizationVerification, catalog).some((error) => /schema version 1/.test(error)));

  const droppedRepository = structuredClone(catalog);
  droppedRepository.repositories = droppedRepository.repositories.filter((repository) => repository.name !== "design");
  assert.ok(validateRepositoryAdditions(repositoryAdditions, organizationVerification, droppedRepository).some((error) => /sealed matrix repository design is absent/.test(error)));
});

test("shared-delivery rollout pins the runtime, consumers, gates, and ownership boundary", () => {
  assert.deepEqual(validateSharedDeliveryRollout(sharedDeliveryRollout), []);

  const mutablePin = structuredClone(sharedDeliveryRollout);
  mutablePin.consumers[0].manifest_runtime_revision = "main";
  assert.ok(validateSharedDeliveryRollout(mutablePin).some((error) => /manifest and lock/.test(error)));

  const leakedBatchDependency = structuredClone(sharedDeliveryRollout);
  leakedBatchDependency.consumers.find((consumer) => consumer.name === "musicbrainz-sql-loader").shared_imports.push("common.batch");
  assert.ok(validateSharedDeliveryRollout(leakedBatchDependency).some((error) => /shared import boundary/.test(error)));

  const rewrittenHistory = structuredClone(sharedDeliveryRollout);
  rewrittenHistory.historical_baseline.machine_record.sha256 = "0".repeat(64);
  assert.ok(validateSharedDeliveryRollout(rewrittenHistory).some((error) => /historical machine_record identity/.test(error)));
});

test("Repowise defect-risk evidence pins indexes, metrics, coverage, beads, and history", () => {
  assert.deepEqual(validateRepowiseDefectRisk(repowiseDefectRisk), []);

  const staleIndex = structuredClone(repowiseDefectRisk);
  staleIndex.repositories[0].index.last_sync_commit = "0".repeat(40);
  assert.ok(validateRepowiseDefectRisk(staleIndex).some((error) => /index completion or freshness/.test(error)));

  const missingCoverage = structuredClone(repowiseDefectRisk);
  missingCoverage.repositories[1].coverage.mapped_files = 0;
  assert.ok(validateRepowiseDefectRisk(missingCoverage).some((error) => /indexed coverage evidence/.test(error)));

  const zombiePool = structuredClone(repowiseDefectRisk);
  zombiePool.removed_surface_attestation.symbol_search_exact_match = true;
  assert.ok(validateRepowiseDefectRisk(zombiePool).some((error) => /ResilientPostgreSQLPool/.test(error)));

  const mislabeledReplacement = structuredClone(repowiseDefectRisk);
  mislabeledReplacement.repowise_recheck_reconciliation.observed_replacement_beads[0].labels.push("repowise-recheck");
  assert.ok(validateRepowiseDefectRisk(mislabeledReplacement).some((error) => /wording/.test(error)));

  const comparedAggregate = structuredClone(repowiseDefectRisk);
  comparedAggregate.comparison_policy.direct_comparison_to_split_repository_averages = true;
  assert.ok(validateRepowiseDefectRisk(comparedAggregate).some((error) => /old monorepo aggregate/.test(error)));

  const missingBead = structuredClone(repowiseDefectRisk);
  missingBead.bead_evidence_matrix.pop();
  assert.ok(validateRepowiseDefectRisk(missingBead).some((error) => /evidence matrix/.test(error)));

  const rewrittenHistory = structuredClone(repowiseDefectRisk);
  rewrittenHistory.historical_records[0].sha256 = "0".repeat(64);
  assert.ok(validateRepowiseDefectRisk(rewrittenHistory).some((error) => /historical evidence identity/.test(error)));
});

test("targeted defect audit pins protocol, revisions, real engines, images, mutations, totals, and history", () => {
  assert.deepEqual(validateTargetedDefectAudit(targetedAudit, targetedAuditProtocol), []);

  const mutableRevision = structuredClone(targetedAudit);
  mutableRevision.repositories[0].revision = "main";
  assert.ok(validateTargetedDefectAudit(mutableRevision, targetedAuditProtocol).some((error) => /exact frozen commit/.test(error)));

  const survivingMutation = structuredClone(targetedAudit);
  survivingMutation.totals.mutation_survivors = 1;
  assert.ok(validateTargetedDefectAudit(survivingMutation, targetedAuditProtocol).some((error) => /zero-finding result/.test(error)));

  const missingMutation = structuredClone(targetedAudit);
  missingMutation.causal_classes[2].protected_mutations.pop();
  assert.ok(validateTargetedDefectAudit(missingMutation, targetedAuditProtocol).some((error) => /protected mutations/.test(error)));

  const rewrittenHistory = structuredClone(targetedAudit);
  rewrittenHistory.historical_records[0].sha256 = "0".repeat(64);
  assert.ok(validateTargetedDefectAudit(rewrittenHistory, targetedAuditProtocol).some((error) => /historical evidence identity/.test(error)));

  const unfrozenProtocol = structuredClone(targetedAuditProtocol);
  unfrozenProtocol.protocol_state = "draft";
  assert.ok(validateTargetedDefectAudit(targetedAudit, unfrozenProtocol).some((error) => /not the frozen protocol/.test(error)));
});

test("portfolio effectiveness verdict pins thresholds, landed scope, descopes, and primary evidence", () => {
  assert.deepEqual(validatePortfolioEffectiveness(portfolioEffectiveness, sharedDeliveryRollout, repowiseDefectRisk, targetedAudit), []);

  const thresholdMiss = structuredClone(portfolioEffectiveness);
  thresholdMiss.normalized_findings.duplicate_mirror_share_pct = 21;
  assert.ok(validatePortfolioEffectiveness(thresholdMiss, sharedDeliveryRollout, repowiseDefectRisk, targetedAudit).some((error) => /normalized duplicate threshold/.test(error)));

  const reopenedMolecule = structuredClone(portfolioEffectiveness);
  reopenedMolecule.linked_landed_molecules[0].status = "open";
  assert.ok(validatePortfolioEffectiveness(reopenedMolecule, sharedDeliveryRollout, repowiseDefectRisk, targetedAudit).some((error) => /closed state/.test(error)));

  const hiddenDescope = structuredClone(portfolioEffectiveness);
  hiddenDescope.explicit_descopes.pop();
  assert.ok(validatePortfolioEffectiveness(hiddenDescope, sharedDeliveryRollout, repowiseDefectRisk, targetedAudit).some((error) => /explicit descopes/.test(error)));

  const promotedRepowise = structuredClone(portfolioEffectiveness);
  promotedRepowise.methodology.supporting_evidence = "Repowise determines the verdict.";
  assert.ok(validatePortfolioEffectiveness(promotedRepowise, sharedDeliveryRollout, repowiseDefectRisk, targetedAudit).some((error) => /primary\/supporting evidence/.test(error)));

  const rewrittenSource = structuredClone(portfolioEffectiveness);
  rewrittenSource.source_records[0].sha256 = "0".repeat(64);
  assert.ok(validatePortfolioEffectiveness(rewrittenSource, sharedDeliveryRollout, repowiseDefectRisk, targetedAudit).some((error) => /source identity/.test(error)));
});

test("canonical catalog rejects deployment ownership that contradicts the active topology", () => {
  const missingIngestionDeployment = structuredClone(catalog);
  const discogs = missingIngestionDeployment.repositories.find((repository) => repository.name === "discogs-ingestion");
  discogs.relationships = discogs.relationships.filter((relationship) => relationship.repository !== "deployment");
  assert.match(validateCanonicalCatalog(missingIngestionDeployment).join("\n"), /discogs-ingestion must be deployed by deployment/);

  const hostedMcp = structuredClone(catalog);
  const mcpServer = hostedMcp.repositories.find((repository) => repository.name === "mcp-server");
  mcpServer.description = mcpServer.description.replace(/^Client-run /, "Hosted ");
  mcpServer.relationships.push({ repository: "deployment", kind: "deployed-by" });
  const errors = validateCanonicalCatalog(hostedMcp).join("\n");
  assert.match(errors, /mcp-server must be described as client-run/);
  assert.match(errors, /mcp-server is client-run and must not be catalogued as deployed by deployment/);
});

test("telemetry ADR preserves the historical default and records the current runtime default", () => {
  const decision = readFileSync(resolve(root, "docs/adr/0006-opentelemetry-metrics.md"), "utf8");
  assert.deepEqual(validateTelemetryDecision(decision), []);
  assert.match(
    validateTelemetryDecision(decision.replace("`60000` ms", "`15000` ms")).join("\n"),
    /60000 ms as the current metric export interval default/,
  );
  assert.match(
    validateTelemetryDecision(decision.replace("OTEL_METRIC_EXPORT_INTERVAL (default 15000 ms)", "OTEL_METRIC_EXPORT_INTERVAL")).join("\n"),
    /preserve the original 15000 ms appendix text/,
  );
});

test("catalog schema rejects private operational metadata fields", async (t) => {
  for (const field of [
    "branch_rule_id",
    "has_issues",
    "provider_id",
    "secret_repositories",
    "source_paths",
    "team_permission",
  ]) {
    await t.test(field, () => {
      const result = validateInstance(mutate((_catalog, repository) => { repository[field] = "excluded"; }));
      assert.equal(result.error, undefined);
      assert.equal(result.status, 2, `${field} unexpectedly passed:\n${result.stdout}${result.stderr}`);
    });
  }
});

test("standards validator accepts the complete synthetic fixture", () => {
  const result = validateInstance(fixture);
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
});

test("standards validator rejects every declared catalog constraint", async (t) => {
  const cases = [
    ["top-level type", () => []],
    ["top-level additionalProperties", () => mutate((catalog) => { catalog.provider_id = 1; })],
    ["schema_version const", () => mutate((catalog) => { catalog.schema_version = 2; })],
    ["repositories type", () => mutate((catalog) => { catalog.repositories = {}; })],
    ["repositories uniqueItems", () => mutate((catalog, repository) => { catalog.repositories.push(structuredClone(repository)); })],
    ["repository type", () => mutate((catalog) => { catalog.repositories = [null]; })],
    ["repository additionalProperties", () => mutate((_catalog, repository) => { repository.provider_id = 1; })],
    ["name type", () => mutate((_catalog, repository) => { repository.name = 1; })],
    ["name pattern", () => mutate((_catalog, repository) => { repository.name = "Invalid_Name"; })],
    ["url type", () => mutate((_catalog, repository) => { repository.url = 1; })],
    ["url format", () => mutate((_catalog, repository) => { repository.url = "not a URL"; })],
    ["description type", () => mutate((_catalog, repository) => { repository.description = 1; })],
    ["description minLength", () => mutate((_catalog, repository) => { repository.description = ""; })],
    ["responsibilities minItems", () => mutate((_catalog, repository) => { repository.responsibilities = []; })],
    ["responsibilities uniqueItems", () => mutate((_catalog, repository) => { repository.responsibilities = ["one", "one"]; })],
    ["responsibilities item type", () => mutate((_catalog, repository) => { repository.responsibilities = [1]; })],
    ["responsibilities item minLength", () => mutate((_catalog, repository) => { repository.responsibilities = [""]; })],
    ["relationships uniqueItems", () => mutate((_catalog, repository) => { repository.relationships.push(structuredClone(repository.relationships[0])); })],
    ["relationship item type", () => mutate((_catalog, repository) => { repository.relationships = [null]; })],
    ["relationship additionalProperties", () => mutate((_catalog, repository) => { repository.relationships[0].provider_id = 1; })],
    ["relationship repository type", () => mutate((_catalog, repository) => { repository.relationships[0].repository = 1; })],
    ["relationship repository pattern", () => mutate((_catalog, repository) => { repository.relationships[0].repository = "Invalid_Name"; })],
    ["relationship kind type", () => mutate((_catalog, repository) => { repository.relationships[0].kind = 1; })],
    ["relationship kind minLength", () => mutate((_catalog, repository) => { repository.relationships[0].kind = ""; })],
    ["homepage type", () => mutate((_catalog, repository) => { repository.homepage = 1; })],
    ["homepage format", () => mutate((_catalog, repository) => { repository.homepage = "not a URL"; })],
    ["languages uniqueItems", () => mutate((_catalog, repository) => { repository.languages = ["JavaScript", "JavaScript"]; })],
    ["languages item type", () => mutate((_catalog, repository) => { repository.languages = [1]; })],
    ["languages item minLength", () => mutate((_catalog, repository) => { repository.languages = [""]; })],
    ["topics uniqueItems", () => mutate((_catalog, repository) => { repository.topics = ["design", "design"]; })],
    ["topics item type", () => mutate((_catalog, repository) => { repository.topics = [1]; })],
    ["topics item pattern", () => mutate((_catalog, repository) => { repository.topics = ["Invalid_Topic"]; })],
    ["license type", () => mutate((_catalog, repository) => { repository.license = 1; })],
    ["license minLength", () => mutate((_catalog, repository) => { repository.license = ""; })],
    ["commercial_license_available type", () => mutate((_catalog, repository) => { repository.commercial_license_available = "false"; })],
    ["release_units uniqueItems", () => mutate((_catalog, repository) => { repository.release_units = ["source", "source"]; })],
    ["release_units item type", () => mutate((_catalog, repository) => { repository.release_units = [1]; })],
    ["release_units item minLength", () => mutate((_catalog, repository) => { repository.release_units = [""]; })],
    ["destination_visibility enum", () => mutate((_catalog, repository) => { repository.destination_visibility = "internal"; })],
    ["publication_status enum", () => mutate((_catalog, repository) => { repository.publication_status = "unknown"; })],
  ];
  for (const field of ["schema_version", "repositories"]) {
    cases.push([`top-level required ${field}`, () => mutate((catalog) => { delete catalog[field]; })]);
  }
  for (const field of ["responsibilities", "relationships", "languages", "topics", "release_units"]) {
    cases.push([`${field} type`, () => mutate((_catalog, repository) => { repository[field] = {}; })]);
  }
  for (const field of schema.$defs.repository.required) {
    cases.push([`repository required ${field}`, () => mutate((_catalog, repository) => { delete repository[field]; })]);
  }
  for (const field of ["repository", "kind"]) {
    cases.push([`relationship required ${field}`, () => mutate((_catalog, repository) => { delete repository.relationships[0][field]; })]);
  }
  for (const [description, createInvalid] of cases) {
    await t.test(description, () => {
      const result = validateInstance(createInvalid());
      assert.equal(result.error, undefined);
      assert.equal(result.status, 2, `${description} unexpectedly passed:\n${result.stdout}${result.stderr}`);
    });
  }
});

import { flattenDescriptions, mapDiscogsFormats, mapFixtureInput, mapMusicBrainzRelease, validateTaxonomy } from "./media-mapper.mjs";
import taxonomy from "../taxonomy/media/v1/media-taxonomy.json" with { type: "json" };

const fixtureDirectory = resolve(root, "taxonomy/media/v1/fixtures");
const fixtures = readdirSync(fixtureDirectory)
  .filter((name) => name.endsWith(".json"))
  .sort()
  .map((name) => JSON.parse(readFileSync(join(fixtureDirectory, name), "utf8")));

test("media taxonomy is internally consistent", () => {
  assert.deepEqual(validateTaxonomy(taxonomy), []);
  assert.deepEqual(taxonomy.families.map((family) => family.id), ["vinyl", "shellac", "grooved_other", "tape", "optical", "digital", "video", "other"]);
  for (const name of ["Vinyl", "Shellac", "CD", "Cassette", "File", "DVD", "Blu-ray", "Box Set", "All Media", "Hybrid"]) {
    assert.ok(name in taxonomy.discogs.formats, `Discogs format ${name} must be mapped`);
  }
  for (const name of ["Vinyl", "12\" Vinyl", "CD", "Cassette", "Digital Media", "Other", "SACD", "DVD-Video", "Shellac"]) {
    assert.ok(name in taxonomy.musicbrainz.formats, `MusicBrainz format ${name} must be mapped`);
  }
});

test("media taxonomy structural validator rejects broken references", () => {
  const broken = structuredClone(taxonomy);
  broken.media.push({ id: "vinyl_78", family: "cylinder", label: "x", defaults: {} });
  broken.discogs.formats.Zzz = { medium: "nope" };
  broken.discogs.descriptions.Zzz = { target: "edition", value: "not_an_edition" };
  broken.musicbrainz.status.Zzz = "not_an_edition";
  const errors = validateTaxonomy(broken);
  assert.ok(errors.some((error) => error.includes("unknown family cylinder")));
  assert.ok(errors.some((error) => error.includes("unknown medium nope")));
  assert.ok(errors.some((error) => error.includes("outside the edition set")));
  assert.ok(errors.some((error) => error.includes("unknown edition not_an_edition")));
});

test("flattenDescriptions accepts every producer and API shape", () => {
  assert.deepEqual(flattenDescriptions({ description: ["LP", "Album"] }), ["LP", "Album"]);
  assert.deepEqual(flattenDescriptions({ description: "Album" }), ["Album"]);
  assert.deepEqual(flattenDescriptions(["7\"", "45 RPM"]), ["7\"", "45 RPM"]);
  assert.deepEqual(flattenDescriptions(undefined), []);
  assert.deepEqual(flattenDescriptions({ other: 1 }), []);
});

test("Discogs mapping routes descriptors to media attributes and release facts", () => {
  const block = mapDiscogsFormats(taxonomy, [
    { name: "Vinyl", qty: "2", text: "Red", descriptions: { description: ["LP", "Album", "Reissue", "Gatefold", "Stereo", "Picture Disc", "Mystery"] } },
    { name: "Box Set", qty: "1", descriptions: { description: ["Limited Edition"] } },
    { name: "All Media", qty: "1" },
    { name: "Unknown Thing", qty: "1" },
  ]);
  assert.equal(block.items.length, 1);
  const [item] = block.items;
  assert.equal(item.medium, "vinyl_12");
  assert.equal(item.qty, 2);
  assert.equal(item.size_inches, 12);
  assert.equal(item.channels, "stereo");
  assert.deepEqual(item.appearance, ["picture_disc"]);
  assert.equal(item.source.text, "Red");
  assert.equal(block.release_kind, "album");
  assert.deepEqual(block.edition, ["limited", "reissue"]);
  assert.equal(block.packaging, "gatefold");
  assert.equal(block.container, "box_set");
  assert.deepEqual(block.flags, ["all_media"]);
  assert.deepEqual(block.families, ["vinyl"]);
  assert.deepEqual(block.unmapped, { formats: ["Unknown Thing"], descriptions: ["Mystery"] });
});

test("Discogs mapping resolves medium by size, applies medium defaults, and never maps release descriptors to media", () => {
  const seven = mapDiscogsFormats(taxonomy, [{ name: "Vinyl", qty: "1", descriptions: ["7\"", "45 RPM", "Single"] }]);
  assert.equal(seven.items[0].medium, "vinyl_7");
  assert.equal(seven.items[0].speed_rpm, 45);
  assert.equal(seven.release_kind, "single");
  const shellac = mapDiscogsFormats(taxonomy, [{ name: "Shellac", qty: "1", descriptions: ["10\""] }]);
  assert.equal(shellac.items[0].medium, "shellac_10");
  assert.equal(shellac.items[0].speed_rpm, 78);
  const bare = mapDiscogsFormats(taxonomy, [{ name: "Vinyl", qty: "1", descriptions: ["Album", "Compilation"] }]);
  assert.equal(bare.items[0].medium, "vinyl_unspecified");
  assert.deepEqual(bare.traits, ["compilation"]);
  const hybrid = mapDiscogsFormats(taxonomy, [{ name: "Hybrid", qty: "1", descriptions: ["SACD", "Album"] }]);
  assert.equal(hybrid.items[0].medium, "optical_sacd");
  assert.deepEqual(hybrid.items[0].variants, ["hybrid_layer"]);
  assert.deepEqual(hybrid.unmapped.descriptions, []);
  const file = mapDiscogsFormats(taxonomy, [{ name: "File", qty: "10", descriptions: ["FLAC", "320 kbps", "Album"] }]);
  assert.equal(file.items[0].medium, "digital_file");
  assert.equal(file.items[0].codec, "flac");
  assert.equal(file.families[0], "digital");
  assert.deepEqual(mapDiscogsFormats(taxonomy, undefined).items, []);
  assert.deepEqual(mapDiscogsFormats(taxonomy, [null, "Vinyl", 3]).items, []);
});

test("MusicBrainz mapping keeps mediums in position order and routes release facts", () => {
  const block = mapMusicBrainzRelease(taxonomy, {
    media: [
      { format: "12\" Vinyl", position: 1, title: "", track_count: 6 },
      { format: "Vinyl", position: 2, title: "", track_count: 5 },
      { format: "Digital Media", position: 3, title: "", track_count: 11 },
      { format: "Other", position: 4, title: "", track_count: 1 },
      { format: null, position: 5, title: "", track_count: 2 },
      { format: "Quantum Crystal", position: 6, title: "", track_count: 1 },
    ],
    status: "Bootleg",
    packaging: "Digipak",
    release_group: { primary_type: "Album", secondary_types: ["Live", "Compilation", "Unknown Type"] },
  });
  assert.deepEqual(block.items.map((item) => item.medium), ["vinyl_12", "vinyl_unspecified", "digital_file", "other_unspecified", "other_unspecified"]);
  assert.deepEqual(block.items.map((item) => item.position), [1, 2, 3, 4, 5]);
  assert.equal(block.items[0].size_inches, 12);
  assert.equal(block.items[0].channels, null);
  assert.deepEqual(block.families, ["digital", "other", "vinyl"]);
  assert.equal(block.release_kind, "album");
  assert.deepEqual(block.traits, ["compilation", "live"]);
  assert.deepEqual(block.edition, ["unofficial"]);
  assert.equal(block.packaging, "digipak");
  assert.deepEqual(block.unmapped, { formats: ["Quantum Crystal"], descriptions: ["Unknown Type"] });
  assert.equal(mapMusicBrainzRelease(taxonomy, { status: "Official" }).edition.length, 0);
});

test("conformance fixtures agree with the reference mapper and cover the required cases", () => {
  assert.deepEqual(validateFixtureSet(taxonomy, fixtures), []);
  assert.ok(fixtures.length >= 9);
  const drifted = structuredClone(fixtures);
  drifted[0].expected.families = ["other"];
  assert.ok(validateFixtureSet(taxonomy, drifted).some((error) => error.includes("differs from the reference mapper")));
  assert.ok(validateFixtureSet(taxonomy, fixtures.slice(0, 1)).some((error) => error.includes("required conformance fixture is missing")));
});

test("non-object format and medium entries are skipped without recording unmapped values", () => {
  const discogsFixture = fixtures.find((entry) => entry.name === "discogs-non-object-entries");
  const musicbrainzFixture = fixtures.find((entry) => entry.name === "musicbrainz-non-object-mediums");
  assert.deepEqual(mapFixtureInput(taxonomy, discogsFixture), discogsFixture.expected);
  assert.equal(discogsFixture.expected.items.length, 1);
  assert.equal(discogsFixture.expected.items[0].medium, "vinyl_12");
  assert.deepEqual(discogsFixture.expected.unmapped, { formats: [], descriptions: [] });
  assert.deepEqual(mapFixtureInput(taxonomy, musicbrainzFixture), musicbrainzFixture.expected);
  assert.equal(musicbrainzFixture.expected.items.length, 1);
  assert.equal(musicbrainzFixture.expected.items[0].medium, "vinyl_12");
  assert.deepEqual(musicbrainzFixture.expected.unmapped, { formats: [], descriptions: [] });
});

test("format and description names that collide with Object.prototype members land in unmapped", () => {
  const fixture = fixtures.find((entry) => entry.name === "discogs-prototype-key-names");
  assert.deepEqual(mapFixtureInput(taxonomy, fixture), fixture.expected);
  assert.deepEqual(fixture.expected.unmapped.formats, ["__proto__", "constructor"]);
  assert.deepEqual(fixture.expected.unmapped.descriptions, ["hasOwnProperty", "toString"]);
  assert.equal(fixture.expected.items.length, 1);
  assert.equal(fixture.expected.items[0].medium, "vinyl_12");
});

test("sortedUnique orders lists by Unicode code point, not UTF-16 code unit", () => {
  const block = mapDiscogsFormats(taxonomy, [{ name: "Vinyl", qty: "1", descriptions: ["￿", "\u{10000}"] }]);
  assert.deepEqual(block.unmapped.descriptions, ["￿", "\u{10000}"]);
});

test("publication handoff carries the media taxonomy digest", () => {
  const script = readFileSync(resolve(root, "scripts/publication-handoff.mjs"), "utf8");
  assert.match(script, /entry\("media_taxonomy", "taxonomy\/media\/v1\/media-taxonomy\.json"/);
});

import {
  validateEventEnvelopeContract,
  validateEventFixtureSet,
  validateEventVocabulary,
  validateIdentityVocabulary,
} from "./validation-policy.mjs";
import identityVocabulary from "../taxonomy/identity/v1/identity-vocabulary.json" with { type: "json" };
import eventVocabulary from "../taxonomy/events/v1/event-types.json" with { type: "json" };
import eventEnvelopeSchema from "../taxonomy/events/v1/event-envelope.schema.json" with { type: "json" };
import impressionSchema from "../taxonomy/events/v1/impression.schema.json" with { type: "json" };

const eventFixtureDirectory = resolve(root, "taxonomy/events/v1/fixtures");
const eventFixtures = readdirSync(eventFixtureDirectory)
  .filter((name) => name.endsWith(".json"))
  .sort()
  .map((file) => ({ file, ...JSON.parse(readFileSync(join(eventFixtureDirectory, file), "utf8")) }));

function validateDocument(schemaPath, document) {
  const directory = mkdtempSync(join(tmpdir(), "groovemap-events-test-"));
  const documentPath = join(directory, "document.json");
  writeFileSync(documentPath, `${JSON.stringify(document)}\n`, "utf8");
  try {
    return spawnSync("jsonschema", ["validate", resolve(root, schemaPath), documentPath, "--format-assertion"], {
      cwd: root,
      encoding: "utf8",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("identity vocabulary carries the closed ADR 0009 sets", () => {
  assert.deepEqual(validateIdentityVocabulary(identityVocabulary), []);
  assert.equal(identityVocabulary.native_id_format, "uuid_v7");
  assert.deepEqual(
    identityVocabulary.entity_kinds.map((kind) => kind.id),
    ["release", "master", "artist", "label", "artifact", "owned_copy", "collection_snapshot", "observation"],
  );
  assert.deepEqual(
    identityVocabulary.providers.map((provider) => provider.id),
    ["discogs", "musicbrainz", "wikidata", "barcode", "catalog_number", "isrc", "matrix"],
  );
  assert.deepEqual(identityVocabulary.sources.map((source) => source.id), ["catalog", "user", "inference"]);
  assert.deepEqual(identityVocabulary.provider_aliases.unique_on, ["provider", "entity_kind", "external_id"]);
  assert.equal(identityVocabulary.provider_aliases.unique_scope, "currently_valid_row");
});

test("identity vocabulary rejects a reopened closed set and a closed alias interval", () => {
  const extraProvider = structuredClone(identityVocabulary);
  extraProvider.providers.push({ id: "spotify", label: "Spotify", kind: "catalog", description: "Not a decided provider." });
  assert.match(validateIdentityVocabulary(extraProvider).join("\n"), /providers must be the closed ADR 0009 set/);

  const relocatedKind = structuredClone(identityVocabulary);
  relocatedKind.entity_kinds.find((kind) => kind.id === "owned_copy").native_table = "catalog_items";
  assert.match(validateIdentityVocabulary(relocatedKind).join("\n"), /owned_copy must live in owned_copies/);

  const providerMinted = structuredClone(identityVocabulary);
  providerMinted.entity_kinds.find((kind) => kind.id === "release").user_creatable = true;
  assert.match(validateIdentityVocabulary(providerMinted).join("\n"), /release misstates whether a user can create it/);

  const closedInterval = structuredClone(identityVocabulary);
  closedInterval.provider_aliases.required.push("valid_to");
  assert.match(validateIdentityVocabulary(closedInterval).join("\n"), /open alias interval must leave valid_to unset/);
});

test("event vocabulary declares each surface and type once, grouped by surface, each with its payload", () => {
  assert.deepEqual(validateEventVocabulary(eventVocabulary), []);
  const ids = eventVocabulary.event_types.map((type) => type.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(eventVocabulary.consent_purposes, ["product_analytics", "model_training"]);
  for (const type of eventVocabulary.event_types) {
    assert.equal(type.id, `${type.surface}.${type.verb}`);
    assert.ok(type.payload_schema.slice("#/$defs/".length) in eventVocabulary.$defs);
  }
  const accepted = validateDocument("taxonomy/events/v1/event-types.schema.json", eventVocabulary);
  assert.equal(accepted.status, 0, `${accepted.stdout}${accepted.stderr}`);
});

// ADR 0010 closes the naming rule, not the set: a new verb on a surface, or a new surface, is additive within
// version 1. Neither the vocabulary's schema nor its rules may hold a second copy of the set that a new type outgrows.
// The ids here are deliberately unlike any real type, so a real addition never collides with them.
function withNewSearchType(vocabulary) {
  const grown = structuredClone(vocabulary);
  const after = grown.event_types.findLastIndex((type) => type.surface === "search") + 1;
  grown.event_types.splice(after, 0, {
    id: "search.example_refined",
    surface: "search",
    verb: "example_refined",
    schema_version: 1,
    description: "A synthetic type proving that a new verb is additive.",
    payload_schema: "#/$defs/example_refined",
  });
  grown.$defs.example_refined = {
    type: "object",
    additionalProperties: false,
    required: ["request_id"],
    properties: { request_id: { $ref: "#/$defs/uuid" } },
  };
  return grown;
}

test("a new event type or surface under the naming rule is additive within version 1", () => {
  const newVerb = withNewSearchType(eventVocabulary);
  assert.deepEqual(validateEventVocabulary(newVerb), []);
  const verbResult = validateDocument("taxonomy/events/v1/event-types.schema.json", newVerb);
  assert.equal(verbResult.status, 0, `the vocabulary schema rejects a new type:\n${verbResult.stdout}${verbResult.stderr}`);

  const newSurface = structuredClone(newVerb);
  newSurface.surfaces.push({ id: "example_surface", label: "Example", description: "A synthetic surface proving that a new surface is additive." });
  newSurface.event_types.push({ ...newVerb.event_types.find((type) => type.id === "search.example_refined"), id: "example_surface.opened", surface: "example_surface", verb: "opened" });
  assert.deepEqual(validateEventVocabulary(newSurface), []);
  const surfaceResult = validateDocument("taxonomy/events/v1/event-types.schema.json", newSurface);
  assert.equal(surfaceResult.status, 0, `the vocabulary schema rejects a new surface:\n${surfaceResult.stdout}${surfaceResult.stderr}`);
});

test("event vocabulary rejects a type or surface declared twice, and types out of surface order", () => {
  const duplicateType = structuredClone(eventVocabulary);
  duplicateType.event_types.splice(1, 0, { ...duplicateType.event_types[0], description: "The same id again." });
  assert.match(validateEventVocabulary(duplicateType).join("\n"), /event type search\.query is declared more than once/);

  const duplicateSurface = structuredClone(eventVocabulary);
  duplicateSurface.surfaces.push({ ...duplicateSurface.surfaces[0], label: "Search again" });
  assert.match(validateEventVocabulary(duplicateSurface).join("\n"), /surface search is declared more than once/);

  const appended = withNewSearchType(eventVocabulary);
  const added = appended.event_types.splice(appended.event_types.findIndex((type) => type.id === "search.example_refined"), 1);
  appended.event_types.push(...added);
  assert.match(validateEventVocabulary(appended).join("\n"), /grouped by surface in the order the surfaces are declared/);
});

test("event vocabulary enforces the past-tense naming rule and its closed exceptions", () => {
  const presentTense = structuredClone(eventVocabulary);
  presentTense.event_types.push({
    id: "collection.item_add",
    surface: "collection",
    verb: "item_add",
    schema_version: 1,
    description: "Present tense names an intention, not an occurrence.",
    payload_schema: "#/$defs/wantlist_item_change",
  });
  const presentTenseErrors = validateEventVocabulary(presentTense).join("\n");
  assert.match(presentTenseErrors, /collection\.item_add does not name something that happened/);

  const grownNouns = structuredClone(eventVocabulary);
  grownNouns.naming_rule.nouns_of_record.push("summary");
  assert.match(validateEventVocabulary(grownNouns).join("\n"), /nouns of record are closed and cannot grow/);

  const unusedIrregular = structuredClone(eventVocabulary);
  unusedIrregular.naming_rule.irregular_past_tense.push("sung");
  assert.match(validateEventVocabulary(unusedIrregular).join("\n"), /unused irregular past tense: sung/);

  const danglingPayload = structuredClone(eventVocabulary);
  danglingPayload.event_types[0].payload_schema = "#/$defs/absent";
  assert.match(validateEventVocabulary(danglingPayload).join("\n"), /payload schema that is not defined/);

  const undeclaredSurface = structuredClone(eventVocabulary);
  undeclaredSurface.event_types[0].surface = "undeclared_surface";
  const undeclaredErrors = validateEventVocabulary(undeclaredSurface).join("\n");
  assert.match(undeclaredErrors, /undeclared surface: undeclared_surface/);
});

test("both envelopes declare every ADR 0010 column and stay tied to the vocabulary", () => {
  assert.deepEqual(validateEventEnvelopeContract(eventEnvelopeSchema, impressionSchema, eventVocabulary), []);
  for (const column of ["consent_purposes", "idempotency_key", "occurred_at", "recorded_at", "model_version", "feature_version"]) {
    assert.ok(eventEnvelopeSchema.required.includes(column), `event envelope must require ${column}`);
  }
  for (const column of ["policy_id", "candidate_set_id", "position", "propensity"]) {
    assert.ok(impressionSchema.required.includes(column), `impression must require ${column}`);
  }

  const optionalConsent = structuredClone(eventEnvelopeSchema);
  optionalConsent.required = optionalConsent.required.filter((column) => column !== "consent_purposes");
  assert.match(
    validateEventEnvelopeContract(optionalConsent, impressionSchema, eventVocabulary).join("\n"),
    /every event envelope column must be present on the wire/,
  );

  const driftedEnum = structuredClone(eventEnvelopeSchema);
  driftedEnum.$defs.eventTypeId.enum = driftedEnum.$defs.eventTypeId.enum.slice(0, 15);
  assert.match(
    validateEventEnvelopeContract(driftedEnum, impressionSchema, eventVocabulary).join("\n"),
    /event_type enumeration has drifted from the vocabulary/,
  );
});

test("event fixtures cover every type, both envelopes, and the required rejections", () => {
  assert.deepEqual(validateEventFixtureSet(eventVocabulary, eventFixtures), []);
  const valid = eventFixtures.filter((entry) => entry.valid);
  assert.equal(
    new Set(valid.filter((entry) => entry.envelope === "event").map((entry) => entry.document.event_type)).size,
    eventVocabulary.event_types.length,
  );
  assert.ok(valid.some((entry) => entry.envelope === "impression"));

  const missingRejection = eventFixtures.filter((entry) => entry.rejection !== "unknown-event-type");
  assert.match(
    validateEventFixtureSet(eventVocabulary, missingRejection).join("\n"),
    /required rejection fixture is missing: unknown-event-type/,
  );

  const uncoveredType = eventFixtures.filter((entry) => entry.document?.event_type !== "consent.revoked");
  assert.match(validateEventFixtureSet(eventVocabulary, uncoveredType).join("\n"), /event type has no valid fixture: consent\.revoked/);
});

test("the envelopes reject an unknown type, a missing consent snapshot, and an unattributable impression", () => {
  const rejections = {
    "unknown-event-type": "taxonomy/events/v1/event-envelope.schema.json",
    "missing-consent-purposes": "taxonomy/events/v1/event-envelope.schema.json",
    "impression-missing-policy-id": "taxonomy/events/v1/impression.schema.json",
    "impression-missing-candidate-set-id": "taxonomy/events/v1/impression.schema.json",
  };
  for (const [rejection, schemaPath] of Object.entries(rejections)) {
    const fixture = eventFixtures.find((entry) => entry.rejection === rejection);
    assert.ok(fixture, `fixture for ${rejection} must exist`);
    const result = validateDocument(schemaPath, fixture.document);
    assert.equal(result.error, undefined);
    assert.equal(result.status, 2, `${rejection} unexpectedly passed:\n${result.stdout}${result.stderr}`);
  }
  const accepted = validateDocument("taxonomy/events/v1/event-envelope.schema.json", eventFixtures.find((entry) => entry.name === "event-search-query").document);
  assert.equal(accepted.status, 0, `${accepted.stdout}${accepted.stderr}`);
});

test("the identity and events capabilities run as standalone validation modes", () => {
  for (const [mode, marker] of [["--identity", /identity vocabulary/], ["--events", /event-type vocabulary/]]) {
    const result = spawnSync(process.execPath, ["scripts/validate.mjs", mode], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
    assert.match(result.stdout, marker);
  }
});

import {
  mapCompanyBlock,
  mapIdentifierBlock,
  normalizeIdentifierValue,
  validateCompanyFixtureSet,
  validateCompanyRoleVocabulary,
  validateIdentifierFixtureSet,
  validateIdentifierVocabulary,
} from "./validation-policy.mjs";
import identifierVocabulary from "../taxonomy/identifiers/v1/identifier-types.json" with { type: "json" };
import companyRoleVocabulary from "../taxonomy/company-roles/v1/company-roles.json" with { type: "json" };

function loadFixtures(directory) {
  const base = resolve(root, directory);
  return readdirSync(base)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((file) => ({ file, ...JSON.parse(readFileSync(join(base, file), "utf8")) }));
}

const identifierFixtures = loadFixtures("taxonomy/identifiers/v1/fixtures");
const companyFixtures = loadFixtures("taxonomy/company-roles/v1/fixtures");

test("identifier vocabulary carries the closed ADR 0011 types and alias namespaces", () => {
  assert.deepEqual(validateIdentifierVocabulary(identifierVocabulary), []);
  assert.deepEqual(
    identifierVocabulary.identifier_types.map((type) => type.id),
    ["barcode", "matrix_runout", "label_code", "rights_society", "asin", "other", "catalog_number"],
  );
  assert.deepEqual(
    identifierVocabulary.alias_namespaces.map((namespace) => [namespace.provider, namespace.type, namespace.normalization]),
    [
      ["barcode", "barcode", "digits_only"],
      ["catalog_number", "catalog_number", "upper_collapse_space"],
      ["matrix", "matrix_runout", "collapse_space"],
    ],
  );
  for (const namespace of identifierVocabulary.alias_namespaces) assert.equal(namespace.alias_source, "catalog");
  assert.equal(identifierVocabulary.discogs.catalog_number_field, "labels[].catno");
});

test("identifier vocabulary rejects a widened alias set and an unsorted raw mapping", () => {
  const widened = structuredClone(identifierVocabulary);
  widened.identifier_types.find((type) => type.id === "asin").alias_provider = "barcode";
  assert.match(validateIdentifierVocabulary(widened).join("\n"), /may mint provider aliases/);

  const unsorted = structuredClone(identifierVocabulary);
  unsorted.discogs.types = { Barcode: "barcode", ASIN: "asin", "Label Code": "label_code", "Matrix / Runout": "matrix_runout", "Rights Society": "rights_society", Other: "other" };
  assert.match(validateIdentifierVocabulary(unsorted).join("\n"), /must be sorted/);

  const minted = structuredClone(identifierVocabulary);
  minted.discogs.types["Catalogue Number"] = "catalog_number";
  assert.match(validateIdentifierVocabulary(minted).join("\n"), /lifted from the label entries/);
});

test("company-role vocabulary maps every closed category and excludes the issuing label", () => {
  assert.deepEqual(validateCompanyRoleVocabulary(companyRoleVocabulary), []);
  assert.deepEqual(
    companyRoleVocabulary.role_categories.map((category) => category.id),
    ["manufacturing", "mastering", "lacquer", "pressing", "distribution", "marketing", "rights", "recording_facility", "other"],
  );
  assert.equal(companyRoleVocabulary.discogs.roles["Pressed By"], "pressing");
  assert.equal(companyRoleVocabulary.discogs.roles["Lacquer Cut At"], "lacquer");
  assert.equal(companyRoleVocabulary.discogs.roles["Glass Mastered At"], "lacquer");
  assert.equal(companyRoleVocabulary.discogs.roles["Mastered At"], "mastering");
  assert.equal(companyRoleVocabulary.discogs.roles.Label, undefined);
});

test("company-role vocabulary rejects an undeclared category and a mapped issuing label", () => {
  const undeclared = structuredClone(companyRoleVocabulary);
  undeclared.discogs.roles["Pressed By"] = "plant";
  assert.match(validateCompanyRoleVocabulary(undeclared).join("\n"), /maps to an undeclared category/);

  const labelled = structuredClone(companyRoleVocabulary);
  labelled.discogs.roles.Label = "rights";
  assert.match(validateCompanyRoleVocabulary(labelled).join("\n"), /not a company credit/);
});

test("identifier normalization keeps digits, case, and whitespace exactly as each namespace declares", () => {
  assert.equal(normalizeIdentifierValue("digits_only", "5 012394-144777"), "5012394144777");
  assert.equal(normalizeIdentifierValue("upper_collapse_space", "  fac   73 "), "FAC 73");
  assert.equal(normalizeIdentifierValue("collapse_space", " PB 41447  A2 "), "PB 41447 A2");
});

test("the reference mappers preserve unknown upstream strings and skip malformed entries", () => {
  const identifiers = mapIdentifierBlock(identifierVocabulary, {
    identifiers: [
      null,
      "Barcode",
      { type: "constructor", value: "inherited" },
      { type: "Barcode", value: " 5012394144777 " },
      { type: "Barcode", value: "  " },
    ],
    labels: [{ catno: "none" }, { catno: "SP-1234" }],
  });
  assert.deepEqual(identifiers.unmapped.types, ["constructor"]);
  assert.deepEqual(identifiers.items.map((item) => item.type), ["other", "barcode", "catalog_number"]);
  assert.deepEqual(identifiers.aliases, [
    { provider: "barcode", external_id: "5012394144777" },
    { provider: "catalog_number", external_id: "SP-1234" },
  ]);

  const companies = mapCompanyBlock(companyRoleVocabulary, {
    companies: [
      null,
      { name: "Damont" },
      { name: "Sarm West", entity_type_name: "hasOwnProperty", entity_type: "99", id: 1 },
      { name: "Damont", entity_type_name: "Pressed By", entity_type: "plant", id: 0 },
    ],
  });
  assert.deepEqual(companies.unmapped.roles, ["hasOwnProperty"]);
  assert.deepEqual(companies.items.map((item) => item.role_category), ["other", "pressing"]);
  assert.deepEqual(companies.items.at(-1).source, { provider: "discogs", entity_type: null });
  assert.equal(companies.items.at(-1).discogs_id, null);
});

test("identifier and company fixtures agree with the reference mappers and cover the required cases", () => {
  assert.deepEqual(validateIdentifierFixtureSet(identifierVocabulary, identifierFixtures), []);
  assert.deepEqual(validateCompanyFixtureSet(companyRoleVocabulary, companyFixtures), []);
  assert.ok(identifierFixtures.length >= 8);
  assert.ok(companyFixtures.length >= 8);
  const drifted = identifierFixtures.map((fixture) => structuredClone(fixture));
  drifted[0].expected.aliases = [];
  assert.match(validateIdentifierFixtureSet(identifierVocabulary, drifted).join("\n"), /differs from the reference mapper/);
});

test("the identifier and company-role capabilities run as standalone validation modes", () => {
  for (const [mode, marker] of [["--identifiers", /identifier vocabulary/], ["--company-roles", /company-role vocabulary/]]) {
    const result = spawnSync(process.execPath, ["scripts/validate.mjs", mode], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
    assert.match(result.stdout, marker);
  }
});

import { sha256 } from "./tooling.mjs";
import {
  VENDORED_VOCABULARIES,
  VOCABULARY_MANIFEST,
  collectVocabularyInputs,
  parseDigestManifest,
  readPromotionRecord,
  validateVocabularyDigests,
  vocabularyFiles,
} from "./vocabulary-digests.mjs";

// The inputs the gate reads from this checkout, with one file's bytes edited in place as a reviewer would see it in a
// diff. The edit must change the text, or the scenario proves nothing.
function editedInputs(path, pattern, replacement) {
  const inputs = collectVocabularyInputs(root);
  const before = readFileSync(resolve(root, path), "utf8");
  const after = before.replace(pattern, replacement);
  assert.notEqual(after, before, `the scenario edit did not apply to ${path}`);
  inputs.digests[path] = sha256(after);
  return { inputs, after };
}

function manifestWith(inputs, path, digest) {
  return inputs.manifest.replace(new RegExp(`^[a-f0-9]{64}(  ${path.replaceAll(".", "\\.")})$`, "m"), `${digest}$1`);
}

test("the reviewed vocabulary manifest covers every vendored v1 vocabulary and schema, and matches this checkout", () => {
  const inputs = collectVocabularyInputs(root);
  assert.deepEqual(validateVocabularyDigests(inputs), []);
  const { entries, errors } = parseDigestManifest(inputs.manifest);
  assert.deepEqual(errors, []);
  assert.deepEqual([...entries.keys()].sort(), VENDORED_VOCABULARIES.flatMap(vocabularyFiles).sort());
  assert.deepEqual(Object.keys(inputs.digests).sort(), [...entries.keys()].sort(), "every v1 JSON file on disk is a reviewed vendored file");
  for (const family of VENDORED_VOCABULARIES) {
    assert.equal(readPromotionRecord(inputs.readmes[family.readme]), entries.get(vocabularyFiles(family)[0]), family.readme);
  }
});

test("re-routing a vocabulary value fails the gate until the reviewed digest and promotion record change with it", () => {
  for (const [name, path, pattern, replacement] of [
    ["media", "taxonomy/media/v1/media-taxonomy.json", /("10\\" Shellac": \{\s*"medium": )"shellac_10"/, '$1"tape_cassette"'],
    ["media", "taxonomy/media/v1/media-taxonomy.json", /("4-Track Cartridge": \{\s*"medium": )"tape_4_track"/, '$1"digital_file"'],
    ["company-roles", "taxonomy/company-roles/v1/company-roles.json", /("Funded By": )"other"/, '$1"rights"'],
    ["events", "taxonomy/events/v1/event-types.json", /("search_query": \{\s*"type": "object",\s*"additionalProperties": )false/, "$1true"],
  ]) {
    const { inputs } = editedInputs(path, pattern, replacement);
    const errors = validateVocabularyDigests(inputs, [name]).join("\n");
    assert.match(errors, new RegExp(`${path.replaceAll(".", "\\.")} differs from its reviewed digest in taxonomy/vocabularies\\.sha256`), `${path}: ${replacement}`);

    // Recording the new digest in the manifest alone still fails: the README promotion record must agree.
    const reviewedOnly = { ...inputs, manifest: manifestWith(inputs, path, inputs.digests[path]) };
    assert.match(validateVocabularyDigests(reviewedOnly, [name]).join("\n"), /promotion record names [a-f0-9]{64} as the canonical v1 bytes, but the reviewed digest/);
  }
});

test("adding an upstream description leaves the README promotion record stale, and the gate says so", () => {
  const path = "taxonomy/media/v1/media-taxonomy.json";
  const { inputs } = editedInputs(path, /("descriptions": \{\n)/, '$1      "13\\"": {\n        "target": "size_inches",\n        "value": 13\n      },\n');
  const recorded = readPromotionRecord(inputs.readmes["taxonomy/media/README.md"]);
  assert.match(validateVocabularyDigests(inputs, ["media"]).join("\n"), /media-taxonomy\.json differs from its reviewed digest/);
  const reviewed = { ...inputs, manifest: manifestWith(inputs, path, inputs.digests[path]) };
  assert.match(validateVocabularyDigests(reviewed, ["media"]).join("\n"), new RegExp(`taxonomy/media/README\\.md promotion record names ${recorded.slice(0, 8)}`));
  const promoted = {
    ...reviewed,
    readmes: { ...reviewed.readmes, "taxonomy/media/README.md": reviewed.readmes["taxonomy/media/README.md"].replace(recorded, inputs.digests[path]) },
  };
  assert.deepEqual(validateVocabularyDigests(promoted, ["media"]), [], "a vocabulary edit with its digest and promotion record reviewed together passes");
});

test("a hand-edited or missing README promotion record fails the gate", () => {
  const inputs = collectVocabularyInputs(root);
  for (const family of VENDORED_VOCABULARIES) {
    const readme = inputs.readmes[family.readme];
    const zeroed = { ...inputs, readmes: { ...inputs.readmes, [family.readme]: readme.replace(readPromotionRecord(readme), "0".repeat(64)) } };
    assert.match(validateVocabularyDigests(zeroed, [family.name]).join("\n"), new RegExp(`promotion record names 0{64}`), family.readme);
    const removed = { ...inputs, readmes: { ...inputs.readmes, [family.readme]: readme.replace("## Current promotion record", "## Promotion notes") } };
    assert.match(validateVocabularyDigests(removed, [family.name]).join("\n"), /has no "Current promotion record"/, family.readme);
  }
});

test("the manifest must be complete, sorted, well formed, and limited to vendored files", () => {
  const inputs = collectVocabularyInputs(root);
  const lines = inputs.manifest.trimEnd().split("\n");
  const run = (manifest, extra = {}) => validateVocabularyDigests({ ...inputs, manifest, ...extra }).join("\n");
  assert.match(run(`${lines.slice(1).join("\n")}\n`), /company-block\.schema\.json has no reviewed digest/);
  assert.match(run(`${[lines[1], lines[0], ...lines.slice(2)].join("\n")}\n`), /entries must be sorted by path/);
  assert.match(run(`${[lines[0], ...lines].join("\n")}\n`), /lists taxonomy\/company-roles\/v1\/company-block\.schema\.json more than once/);
  assert.match(run(lines.join("\n")), /must end with a newline/);
  assert.match(run(`${lines.join("\n")}\nnot a digest line\n`), /invalid entry/);
  assert.match(run(`${lines.join("\n")}\n${"a".repeat(64)}  taxonomy/mb-tag-genre/v1/x.json\n`), /not a vendored v1 vocabulary or schema/);
  assert.match(run(""), new RegExp(`${VOCABULARY_MANIFEST.replaceAll(".", "\\.")} is empty`));
  const unreviewed = { digests: { ...inputs.digests, "taxonomy/events/v1/payload-extra.schema.json": "b".repeat(64) } };
  assert.match(run(inputs.manifest, unreviewed), /payload-extra\.schema\.json is a v1 events file with no reviewed digest/);
  const deleted = { digests: { ...inputs.digests } };
  delete deleted.digests["taxonomy/identity/v1/identity-vocabulary.schema.json"];
  assert.match(run(inputs.manifest, deleted), /identity-vocabulary\.schema\.json is missing/);
});

test("event payload schemas stay closed: loosening one is rejected by the vocabulary itself", () => {
  const loosened = structuredClone(eventVocabulary);
  loosened.$defs.search_query.additionalProperties = true;
  assert.match(validateEventVocabulary(loosened).join("\n"), /#\/\$defs\/search_query must declare additionalProperties: false \(found true\)/);

  const unstated = structuredClone(eventVocabulary);
  delete unstated.$defs.consent_change.additionalProperties;
  assert.match(validateEventVocabulary(unstated).join("\n"), /#\/\$defs\/consent_change must declare additionalProperties: false \(found null\)/);

  const nested = structuredClone(eventVocabulary);
  nested.$defs.search_query.properties.context = { type: "object", properties: { locale: { type: "string" } } };
  assert.match(validateEventVocabulary(nested).join("\n"), /#\/\$defs\/search_query\/properties\/context must declare additionalProperties: false/);
});

test("each vocabulary capability checks its reviewed digests as a standalone validation mode", () => {
  for (const [mode, name] of [["--taxonomy", "media"], ["--identity", "identity"], ["--events", "events"], ["--identifiers", "identifiers"], ["--company-roles", "company-roles"]]) {
    const result = spawnSync(process.execPath, ["scripts/validate.mjs", mode], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
    assert.match(result.stdout, new RegExp(`${name} vocabulary and schema file\\(s\\) against taxonomy/vocabularies\\.sha256`));
  }
});

test("catalog licenses follow this repository's LICENSE and ADR 0003", () => {
  const licenseText = readFileSync(resolve(root, "LICENSE"), "utf8");
  const adrText = readFileSync(resolve(root, "docs/adr/0003-agpl-commercial-licensing.md"), "utf8");
  assert.deepEqual(validateCatalogLicenses(catalog, licenseText, adrText), []);
  assert.deepEqual(parseCopyleftRepositories(adrText), {
    license: "AGPL-3.0-only",
    repositories: ["analytics-engine", "catalog-api", "graph-explorer", "operations-console"],
  });

  const wrongDesign = structuredClone(catalog);
  repositoryIn(wrongDesign, "design").license = "AGPL-3.0-only";
  assert.match(validateCatalogLicenses(wrongDesign, licenseText, adrText).join("\n"), /design's catalog license is AGPL-3.0-only, but its LICENSE grants MIT/);

  const wrongApi = structuredClone(catalog);
  repositoryIn(wrongApi, "catalog-api").license = "MIT";
  assert.match(validateCatalogLicenses(wrongApi, licenseText, adrText).join("\n"), /catalog-api's catalog license is MIT, but ADR 0003 decides AGPL-3.0-only/);

  const noCommercial = structuredClone(catalog);
  repositoryIn(noCommercial, "graph-explorer").commercial_license_available = false;
  assert.match(validateCatalogLicenses(noCommercial, licenseText, adrText).join("\n"), /graph-explorer's catalog must set commercial_license_available to true/);

  assert.equal(detectLicenseId("// SPDX-License-Identifier: Apache-2.0\n"), "Apache-2.0");
  assert.match(validateCatalogLicenses(catalog, "Some custom terms", adrText).join("\n"), /LICENSE names no licence/);
  assert.match(validateCatalogLicenses(catalog, licenseText, "No decision here").join("\n"), /cannot read its decision sentence/);
});

test("the documentation index fails when an ADR, a spike, or a top-level row goes missing", () => {
  const input = {
    docsReadme: "- [ADR 1](adr/0001-a.md)\n- [ADR 2](adr/0002-b.md)\n- [report](spikes/gm-design-aaaa-report.md)\n- [spike](spikes/gm-design-bbbb/README.md)\n",
    readme: "# T\n\n## What lives here\n\n| Path | Owns |\n| --- | --- |\n| [`docs/`](docs/README.md) | x |\n| [`taxonomy/media/`](taxonomy/media/README.md) | y |\n\n## Next\n\n| `scripts/` | not in the section |\n",
    adrFiles: ["0001-a.md", "0002-b.md"],
    spikeDirectories: ["gm-design-aaaa", "gm-design-bbbb"],
    spikeReports: ["gm-design-aaaa-report.md"],
    topLevelDirectories: ["docs", "taxonomy"],
  };
  assert.deepEqual(validateDocumentationIndex(input), []);
  assert.match(validateDocumentationIndex({ ...input, docsReadme: input.docsReadme.replace(/- \[ADR 2\].*\n/, "") }).join("\n"), /does not link docs\/adr\/0002-b\.md/);
  assert.match(validateDocumentationIndex({ ...input, docsReadme: "prose naming adr/0001-a.md only" }).join("\n"), /does not link docs\/adr\/0001-a\.md/);
  assert.match(validateDocumentationIndex({ ...input, spikeDirectories: [...input.spikeDirectories, "gm-design-cccc"] }).join("\n"), /does not link docs\/spikes\/gm-design-cccc\//);
  assert.match(validateDocumentationIndex({ ...input, spikeReports: [...input.spikeReports, "gm-design-dddd-report.md"] }).join("\n"), /does not link docs\/spikes\/gm-design-dddd-report\.md/);
  assert.match(validateDocumentationIndex({ ...input, topLevelDirectories: [...input.topLevelDirectories, "scripts"] }).join("\n"), /no row for scripts\//);
  assert.match(validateDocumentationIndex({ ...input, readme: "# T\n" }).join("\n"), /no 'What lives here' section/);
});

test("automation pin is validated by shape so version bumps pass", () => {
  const base = "    uses: groovemap-music/automation/.github/workflows/reusable-ci.yml";
  const sha = "8e00573c94eac5e4f9a5cad6b989b51f6572fde5";
  const other = "0123456789abcdef0123456789abcdef01234567";
  assert.equal(validateAutomationPin(`${base}@${sha} # v0.1.0`), null);
  assert.equal(validateAutomationPin(`${base}@${other} # v0.2.13`), null);
  assert.notEqual(validateAutomationPin(`${base}@${sha}`), null);
  assert.notEqual(validateAutomationPin(`${base}@${sha} # main`), null);
  assert.notEqual(validateAutomationPin(`${base}@8e00573 # v0.1.0`), null);
  assert.notEqual(validateAutomationPin(`${base}@${sha.toUpperCase()} # v0.1.0`), null);
  assert.notEqual(validateAutomationPin(`${base}@${sha} # v0.1`), null);
  assert.notEqual(validateAutomationPin(`${base}@${sha} # v0.1.0\n${base}@${other} # v0.1.0`), null);
});
