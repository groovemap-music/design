// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { renderContractManifest, listContractFiles, contractManifestPath } from "./contract-manifests.mjs";
import { BRAND_ASSETS_MANIFEST, buildHandoff, pinnedFiles } from "./publication-handoff.mjs";
import { ROOT, sha256 } from "./tooling.mjs";
import { VENDORED_VOCABULARIES, readPromotionRecord } from "./vocabulary-digests.mjs";

// A scratch copy of just the inputs the handoff reads.
function scratch() {
  const directory = mkdtempSync(join(tmpdir(), "publication-handoff-"));
  for (const path of ["catalog", "taxonomy", "brand/assets.sha256", "CHANGELOG.md"]) {
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    cpSync(join(ROOT, path), join(directory, path), { recursive: true });
  }
  return directory;
}

function withScratch(body) {
  const directory = scratch();
  try {
    return body(directory);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const handoff = (directory, options = {}) => buildHandoff(directory, { commit: "0".repeat(40), ...options });

test("the handoff prints the brand and vocabulary manifests and a digest for every pinned file, schemas included", () => {
  const fields = handoff(ROOT);
  assert.equal(fields.brand_assets_manifest_sha256, sha256(readFileSync(join(ROOT, BRAND_ASSETS_MANIFEST))));
  assert.equal(fields.vocabulary_manifest_sha256, sha256(readFileSync(join(ROOT, "taxonomy/vocabularies.sha256"))));
  assert.deepEqual(fields.pinned_files, pinnedFiles(ROOT));
  for (const schema of [
    "taxonomy/events/v1/event-envelope.schema.json",
    "taxonomy/events/v1/impression.schema.json",
    "taxonomy/identifiers/v1/identifier-block.schema.json",
    "taxonomy/company-roles/v1/company-block.schema.json",
  ]) {
    assert.equal(fields.pinned_files[schema], sha256(readFileSync(join(ROOT, schema))), schema);
  }
  for (const family of VENDORED_VOCABULARIES) assert.ok(fields.pinned_files[contractManifestPath(family)], family.name);
});

test("the handoff does not count terms: an additive change to a vocabulary and a new fixture pass", () => {
  withScratch((directory) => {
    const before = handoff(directory);
    // A new identifier type and a new role category, as the vocabularies allow within version 1.
    const identifiers = join(directory, "taxonomy/identifiers/v1/identifier-types.json");
    const document = JSON.parse(readFileSync(identifiers, "utf8"));
    document.identifier_types.push({ ...document.identifier_types[0], id: "walkthrough_extra" });
    writeFileSync(identifiers, `${JSON.stringify(document, null, 2)}\n`);
    const roles = join(directory, "taxonomy/company-roles/v1/company-roles.json");
    const rolesDocument = JSON.parse(readFileSync(roles, "utf8"));
    rolesDocument.role_categories.push({ ...rolesDocument.role_categories[0], id: "walkthrough_extra" });
    writeFileSync(roles, `${JSON.stringify(rolesDocument, null, 2)}\n`);
    // A new fixture in the events contract.
    writeFileSync(join(directory, "taxonomy/events/v1/fixtures/extra-walkthrough.json"), "{}\n");
    // Record the change the way a contributor does: reviewed digests, promotion records, contract manifests, changelog.
    const manifestPath = join(directory, "taxonomy/vocabularies.sha256");
    let manifest = readFileSync(manifestPath, "utf8");
    for (const path of ["taxonomy/identifiers/v1/identifier-types.json", "taxonomy/company-roles/v1/company-roles.json"]) {
      manifest = manifest.replace(new RegExp(`^[0-9a-f]{64}(  ${path.replaceAll(".", "\\.")})$`, "m"), (_, rest) => `${sha256(readFileSync(join(directory, path)))}${rest}`);
    }
    writeFileSync(manifestPath, manifest);
    let changelog = readFileSync(join(directory, "CHANGELOG.md"), "utf8").split("\n");
    for (const family of VENDORED_VOCABULARIES.filter((item) => ["identifiers", "company-roles", "events"].includes(item.name))) {
      const readme = join(directory, family.readme);
      const text = readFileSync(readme, "utf8");
      writeFileSync(readme, text.replaceAll(readPromotionRecord(text), sha256(readFileSync(join(directory, family.directory, family.vocabulary)))));
      const files = Object.fromEntries(listContractFiles(directory, family).map((file) => [file, sha256(readFileSync(join(directory, family.directory, file)))]));
      const contract = renderContractManifest(files);
      writeFileSync(join(directory, contractManifestPath(family)), contract);
      const last = changelog.findLastIndex((line) => line.startsWith("| "));
      changelog.splice(last + 1, 0, `| ${changelog[last].split("|")[1].trim()} | ${family.name} | \`${sha256(contract)}\` | Additive change (test). | python-libraries |`);
    }
    writeFileSync(join(directory, "CHANGELOG.md"), changelog.join("\n"));

    const after = handoff(directory);
    assert.equal(after.identifier_type_count, before.identifier_type_count + 1);
    assert.equal(after.company_role_category_count, before.company_role_category_count + 1);
    assert.equal(after.events_contract_file_count, before.events_contract_file_count + 1);
    assert.ok("taxonomy/events/v1/fixtures/extra-walkthrough.json" in after.pinned_files);
  });
});

test("changing a pinned file between validation and handoff fails and names the file", () => {
  withScratch((directory) => {
    for (const path of ["taxonomy/events/v1/event-envelope.schema.json", "catalog/repositories.json", BRAND_ASSETS_MANIFEST]) {
      const original = readFileSync(join(directory, path));
      assert.throws(
        () => handoff(directory, { afterValidation: () => writeFileSync(join(directory, path), `${original.toString("utf8")}\n`) }),
        (error) => error.message.includes("pinned files changed after validation") && error.message.includes(`- ${path}`),
        path,
      );
      writeFileSync(join(directory, path), original);
    }
  });
});
