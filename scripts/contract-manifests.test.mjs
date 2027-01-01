// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import {
  CHANGELOG,
  collectContractInputs,
  contractHandoff,
  contractKey,
  contractManifestPath,
  listContractFiles,
  parseChangelog,
  parseContractManifest,
  renderContractManifest,
  validateContractManifests,
} from "./contract-manifests.mjs";
import { ROOT as root, sha256 } from "./tooling.mjs";
import { VENDORED_VOCABULARIES, collectVocabularyInputs, validateVocabularyDigests } from "./vocabulary-digests.mjs";

// The three media fixtures d537560 added on 2026-09-04, a day after every consumer pinned 5e89a70.
const LATE_MEDIA_FIXTURES = ["fixtures/discogs-non-object-entries.json", "fixtures/discogs-prototype-key-names.json", "fixtures/musicbrainz-non-object-mediums.json"];

function family(name) {
  return VENDORED_VOCABULARIES.find((candidate) => candidate.name === name);
}

function withoutChangelogLine(changelog, pattern) {
  const lines = changelog.split("\n");
  const kept = lines.filter((line) => !pattern.test(line));
  assert.equal(kept.length, lines.length - 1, `exactly one changelog line must match ${pattern}`);
  return kept.join("\n");
}

function appendChangelogLine(changelog, cells) {
  return `${changelog.trimEnd()}\n| ${cells.join(" | ")} |\n`;
}

test("every vendored contract manifest lists exactly the files on disk, and CHANGELOG.md names its current digest", () => {
  const inputs = collectContractInputs(root);
  assert.deepEqual(validateContractManifests(inputs), []);
  for (const item of VENDORED_VOCABULARIES) {
    const manifest = inputs.manifests[item.name];
    assert.equal(manifest, renderContractManifest(inputs.files[item.name]), `${contractManifestPath(item)} is regenerated from the bytes on disk`);
    const { entries, errors } = parseContractManifest(manifest, contractManifestPath(item));
    assert.deepEqual(errors, []);
    assert.deepEqual([...entries.keys()], listContractFiles(root, item));
    for (const path of [item.vocabulary, ...item.schemas]) assert.ok(entries.has(path), `${item.name} contract covers ${path}`);
    const fixtures = [...entries.keys()].filter((path) => path.startsWith("fixtures/"));
    if (item.name !== "identity") assert.ok(fixtures.length > 0, `${item.name} contract covers its fixtures`);
    const latest = parseChangelog(inputs.changelog).entries.filter((row) => row.contract === item.name).at(-1);
    assert.equal(latest.sha256, sha256(manifest), `the latest ${CHANGELOG} line for ${item.name}`);
  }
});

test("replay: the three fixtures added after 5e89a70 moved no digest a consumer watched, and now move the media contract", () => {
  const inputs = collectContractInputs(root);
  const media = family("media");
  for (const path of LATE_MEDIA_FIXTURES) assert.ok(path in inputs.files.media, `${path} is part of the media contract`);

  // Design as every consumer pinned it: today's media files without the three late fixtures, whatever else the
  // vocabulary has gained since. Its contract digest is computed, not frozen, so a new format name or a new fixture
  // does not break this replay. CHANGELOG.md gets one line for that pinned digest in place of every media line.
  const pinnedFiles = { ...inputs.files.media };
  for (const path of LATE_MEDIA_FIXTURES) delete pinnedFiles[path];
  const pinnedManifest = renderContractManifest(pinnedFiles);
  const pinnedDigest = sha256(pinnedManifest);
  const mediaLines = inputs.changelog.split("\n").filter((line) => /^\| \d{4}-\d{2}-\d{2} \| media \|/.test(line));
  assert.ok(mediaLines.length >= 2, "CHANGELOG.md keeps the media lines for 5e89a70 and d537560");
  const pinnedLine = mediaLines[0].replace(/`[a-f0-9]{64}`/, `\`${pinnedDigest}\``);
  const pinnedChangelog = inputs.changelog
    .split("\n")
    .filter((line) => !mediaLines.includes(line) || line === mediaLines[0])
    .map((line) => (line === mediaLines[0] ? pinnedLine : line))
    .join("\n");
  const pinned = { ...inputs, manifests: { ...inputs.manifests, media: pinnedManifest }, files: { ...inputs.files, media: pinnedFiles }, changelog: pinnedChangelog };
  assert.deepEqual(validateContractManifests(pinned, ["media"]), []);

  // 9fdee08 added the fixtures and nothing else. The vocabulary digest gate cannot see it: the vocabulary and schema
  // bytes did not change. The contract gate names each fixture.
  const added = { ...pinned, files: { ...inputs.files } };
  assert.deepEqual(validateVocabularyDigests(collectVocabularyInputs(root), ["media"]), [], "the vocabulary-only gate passes either way");
  const unlisted = validateContractManifests(added, ["media"]).join("\n");
  for (const path of LATE_MEDIA_FIXTURES) {
    assert.match(unlisted, new RegExp(`taxonomy/media/v1/${path.replaceAll(".", "\\.")} is part of the media contract but taxonomy/media/v1/contract\\.sha256 does not list it`));
  }

  // Regenerating the manifest moves the contract digest, which consumers watch; the change still fails until
  // CHANGELOG.md tells them, in a line naming the new digest and who must re-vendor.
  const regenerated = { ...added, manifests: { ...added.manifests, media: renderContractManifest(added.files.media) } };
  assert.notEqual(sha256(regenerated.manifests.media), pinnedDigest);
  assert.match(validateContractManifests(regenerated, ["media"]).join("\n"), new RegExp(`the media contract is now [a-f0-9]{64}, but the latest CHANGELOG\\.md line for it names ${pinnedDigest}`));
  const told = { ...regenerated, changelog: inputs.changelog };
  assert.deepEqual(validateContractManifests(told, ["media"]), []);
  assert.equal(contractHandoff(told).media_contract_sha256, sha256(readFileSync(resolve(root, contractManifestPath(media)))));
});

test("editing, adding, or removing any contract file fails the gate until the manifest and changelog move with it", () => {
  const inputs = collectContractInputs(root);
  const run = (name, files) => validateContractManifests({ ...inputs, files: { ...inputs.files, [name]: files } }, [name]).join("\n");
  for (const item of VENDORED_VOCABULARIES) {
    const files = inputs.files[item.name];
    for (const path of [item.schemas[0], Object.keys(files).find((candidate) => candidate.startsWith("fixtures/"))].filter(Boolean)) {
      assert.match(run(item.name, { ...files, [path]: "0".repeat(64) }), new RegExp(`${item.directory}/${path.replaceAll(".", "\\.")} differs from ${item.directory}/contract\\.sha256`), `${item.name}: ${path}`);
      const removed = { ...files };
      delete removed[path];
      assert.match(run(item.name, removed), new RegExp(`contract\\.sha256 lists ${path.replaceAll(".", "\\.")}, which is missing`), `${item.name}: ${path}`);
    }
    assert.match(run(item.name, { ...files, "fixtures/new-case.json": "a".repeat(64) }), /fixtures\/new-case\.json is part of the .* contract but .* does not list it/);
    const label = contractManifestPath(item);
    const missing = validateContractManifests({ ...inputs, manifests: { ...inputs.manifests, [item.name]: undefined } }, [item.name]).join("\n");
    assert.match(missing, new RegExp(`${label.replaceAll(".", "\\.")} is missing or empty`));
  }
});

test("a contract manifest must be sorted, unique, newline-terminated, and relative to its v1 directory", () => {
  const inputs = collectContractInputs(root);
  const lines = inputs.manifests.media.trimEnd().split("\n");
  const run = (manifest) => validateContractManifests({ ...inputs, manifests: { ...inputs.manifests, media: manifest } }, ["media"]).join("\n");
  assert.match(run(`${[lines[1], lines[0], ...lines.slice(2)].join("\n")}\n`), /entries must be sorted by path/);
  assert.match(run(`${[lines[0], ...lines].join("\n")}\n`), /lists fixtures\/discogs-2xlp-gatefold-reissue\.json more than once/);
  assert.match(run(lines.join("\n")), /must end with a newline/);
  for (const path of ["../media-taxonomy.json", "/media-taxonomy.json", "taxonomy/media/v1/media-taxonomy.json ", ".hidden.json"]) {
    assert.match(run(`${lines.join("\n")}\n${"a".repeat(64)}  ${path}\n`), /has an invalid entry/, path);
  }
});

test("CHANGELOG.md is one well-formed line per contract change, oldest first, naming catalog repositories", () => {
  const inputs = collectContractInputs(root);
  const run = (changelog, names = ["media"]) => validateContractManifests({ ...inputs, changelog }, names).join("\n");
  const row = (cells) => appendChangelogLine(inputs.changelog, cells);
  const current = sha256(inputs.manifests.media);
  assert.match(run(inputs.changelog.replace("## Contract changes", "## Changes")), /has no "## Contract changes" section/);
  assert.match(run(inputs.changelog.replace("| Must re-vendor |", "| Consumers |")), /must start with the header/);
  assert.match(run(row(["2026-13-01", "media", `\`${current}\``, "x", "python-libraries"])), /invalid date/);
  assert.match(run(row(["2026-09-01", "media", `\`${current}\``, "x", "python-libraries"])), /is out of order; rows are oldest first/);
  assert.match(run(row(["2026-12-31", "media", current, "x", "python-libraries"])), /must name the contract SHA-256 as one backticked/);
  assert.match(run(row(["2026-12-31", "media", `\`${current}\``, "", "python-libraries"])), /must say what changed/);
  assert.match(run(row(["2026-12-31", "media", `\`${current}\``, "x", ""])), /must name who must re-vendor/);
  assert.match(run(row(["2026-12-31", "media", `\`${current}\``, "x", "python-libraries, someone-else"])), /names someone-else, which is not a catalog repository/);
  assert.match(run(row(["2026-12-31", "genres", `\`${current}\``, "x", "python-libraries"])), /names an unknown contract "genres"/);
  assert.match(run(row(["2026-12-31", "media", `\`${current}\``, "x", "python-libraries"])), /lists the media contract [a-f0-9]{64} twice in a row; one line per contract change/);
  assert.match(run(`${inputs.changelog.trimEnd()}\n| 2026-12-31 | media |\n`), /malformed contract row/);
  const noIdentity = withoutChangelogLine(inputs.changelog, /^\| 2026-09-13 \| identity \|/);
  assert.match(run(noIdentity, ["identity"]), /has no line for the identity contract; its current digest is 4adf9b10/);
  assert.deepEqual(run(noIdentity, ["media"]), "", "a missing line for one contract does not fail another contract's recipe");
});

test("the publication handoff prints every contract digest and refuses an untold contract change", () => {
  const inputs = collectContractInputs(root);
  const fields = contractHandoff(inputs);
  for (const item of VENDORED_VOCABULARIES) {
    const key = contractKey(item);
    assert.equal(fields[`${key}_contract_path`], contractManifestPath(item));
    assert.equal(fields[`${key}_contract_sha256`], sha256(readFileSync(resolve(root, contractManifestPath(item)))));
    assert.equal(fields[`${key}_contract_file_count`], listContractFiles(root, item).length);
  }
  const untold = { ...inputs, files: { ...inputs.files, media: { ...inputs.files.media, "fixtures/new-case.json": "a".repeat(64) } } };
  assert.throws(() => contractHandoff(untold), /fixtures\/new-case\.json is part of the media contract/);

  const script = readFileSync(resolve(root, "scripts/publication-handoff.mjs"), "utf8");
  assert.match(script, /const contracts = contractHandoff\(collectContractInputs\(root\)\);/);
  assert.match(script, /^ {4}\.\.\.contracts,$/m);
});

test("each vocabulary README tells consumers to pin the contract digest, and how a contract change is recorded", () => {
  for (const item of VENDORED_VOCABULARIES) {
    const readme = readFileSync(resolve(root, item.readme), "utf8");
    assert.match(readme, /\(v1\/contract\.sha256\)/, item.readme);
    assert.match(readme, new RegExp(`${contractKey(item)}_contract_sha256`), item.readme);
    assert.match(readme, /CHANGELOG\.md/, item.readme);
  }
});
