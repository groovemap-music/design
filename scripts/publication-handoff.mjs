// SPDX-License-Identifier: MIT

// The publication handoff: the digests a reviewer hands to infra and consumers pin. Nothing here counts a vocabulary's
// terms or the catalog's repositories, because the gate allows those sets to grow within version 1. The handoff's
// identity is the digest of every pinned file, taken before validation and again after it. A file that changes in
// between fails the handoff; a file added before the first snapshot is simply listed.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { collectContractInputs, contractHandoff, contractManifestPath, listContractFiles } from "./contract-manifests.mjs";
import { GateError, sha256 } from "./tooling.mjs";
import { VENDORED_VOCABULARIES, VOCABULARY_MANIFEST, collectVocabularyInputs, validateVocabularyDigests } from "./vocabulary-digests.mjs";

export const CATALOG = "catalog/repositories.json";
export const BRAND_ASSETS_MANIFEST = "brand/assets.sha256";
const CATALOG_SOURCE_REPOSITORIES = ["discogs-ingestion", "musicbrainz-ingestion"];

function byCodePoint(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

// Every file a consumer pins, path -> SHA-256, sorted by path. It is derived, never typed: each vendored v1 directory
// contributes everything its contract manifest covers (vocabulary, schemas, fixtures) plus the manifest itself, and the
// catalog, the reviewed-digest manifest, and the brand asset manifest are added to those.
export function pinnedFiles(root) {
  const paths = [CATALOG, VOCABULARY_MANIFEST, BRAND_ASSETS_MANIFEST];
  for (const family of VENDORED_VOCABULARIES) {
    paths.push(contractManifestPath(family));
    for (const file of listContractFiles(root, family)) paths.push(`${family.directory}/${file}`);
  }
  return Object.fromEntries([...new Set(paths)].sort(byCodePoint).map((path) => [path, sha256(readFileSync(resolve(root, path)))]));
}

function changedPaths(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].sort(byCodePoint).filter((path) => before[path] !== after[path]);
}

function readJson(root, path) {
  return JSON.parse(readFileSync(resolve(root, path), "utf8"));
}

// options.commit: the design commit to name. options.afterValidation: called once validation has finished, before the
// identity is compared again (a seam for tests that change a pinned file mid-handoff).
export function buildHandoff(root, { commit, afterValidation = () => {} }) {
  const before = pinnedFiles(root);

  const catalog = readJson(root, CATALOG);
  if (catalog.schema_version !== 1) throw new GateError("catalog identity changed after validation");
  const names = new Set(catalog.repositories.map((repository) => repository.name));
  if (!CATALOG_SOURCE_REPOSITORIES.every((name) => names.has(name)) || names.has("catalog-ingestion")) {
    throw new GateError("source-owned catalog ingestion identity changed after validation");
  }

  const vocabularies = {};
  const versions = {};
  for (const family of VENDORED_VOCABULARIES) {
    const document = readJson(root, `${family.directory}/${family.vocabulary}`);
    vocabularies[family.name] = document;
    versions[family.name] = document.vocabulary_version ?? document.taxonomy_version;
    if (versions[family.name] !== "1") throw new GateError(`${family.name} vocabulary identity changed after validation`);
  }
  if (vocabularies.identity.native_id_format !== "uuid_v7") throw new GateError("identity vocabulary identity changed after validation");

  const digestErrors = validateVocabularyDigests(collectVocabularyInputs(root));
  if (digestErrors.length !== 0) throw new GateError(`vocabulary identity changed after validation${digestErrors.map((error) => `\n- ${error}`).join("")}`);
  // Throws when a contract file is not in its manifest or the manifest has no CHANGELOG.md line, so the handoff never
  // names a contract consumers were not told about.
  const contracts = contractHandoff(collectContractInputs(root));

  afterValidation();
  const changed = changedPaths(before, pinnedFiles(root));
  if (changed.length !== 0) throw new GateError(`pinned files changed after validation:${changed.map((path) => `\n- ${path}`).join("")}`);

  const entry = (name, path, version, countField, count) => ({
    [`${name}_path`]: path,
    [`${name}_sha256`]: before[path],
    [`${name}_version`]: version,
    ...(countField === undefined ? {} : { [countField]: count }),
  });
  return {
    schema_version: 1,
    design_commit: commit,
    catalog_path: CATALOG,
    catalog_sha256: before[CATALOG],
    catalog_schema_version: catalog.schema_version,
    catalog_repository_count: catalog.repositories.length,
    catalog_source_repositories: CATALOG_SOURCE_REPOSITORIES,
    ...entry("media_taxonomy", "taxonomy/media/v1/media-taxonomy.json", versions.media),
    ...entry("identity_vocabulary", "taxonomy/identity/v1/identity-vocabulary.json", versions.identity),
    ...entry("event_types", "taxonomy/events/v1/event-types.json", versions.events, "event_type_count", vocabularies.events.event_types.length),
    ...entry("identifier_types", "taxonomy/identifiers/v1/identifier-types.json", versions.identifiers, "identifier_type_count", vocabularies.identifiers.identifier_types.length),
    ...entry("company_roles", "taxonomy/company-roles/v1/company-roles.json", versions["company-roles"], "company_role_category_count", vocabularies["company-roles"].role_categories.length),
    vocabulary_manifest_path: VOCABULARY_MANIFEST,
    vocabulary_manifest_sha256: before[VOCABULARY_MANIFEST],
    brand_assets_manifest_path: BRAND_ASSETS_MANIFEST,
    brand_assets_manifest_sha256: before[BRAND_ASSETS_MANIFEST],
    ...contracts,
    pinned_files: before,
    publication_action_performed: false,
  };
}
