// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import {
  BEGIN_MARKER,
  CONSUMERS_PATH,
  END_MARKER,
  GUIDE_PATH,
  assetMap,
  checkConsumerPins,
  extractGeneratedSection,
  loadCurrent,
  parseTokenNames,
  pinFromRecord,
  renderConsumerSection,
  replaceGeneratedSection,
  tokenDrift,
  validateConsumerRecord,
  validateGuide,
  brandCounts,
  replaceBrandCounts,
} from "./brand-consumers.mjs";
import { ROOT } from "./tooling.mjs";

const record = JSON.parse(readFileSync(resolve(ROOT, CONSUMERS_PATH), "utf8"));
const guide = readFileSync(resolve(ROOT, GUIDE_PATH), "utf8");
const current = loadCurrent();
const clone = () => structuredClone(record);
const consumer = (value, name) => value.consumers.find((entry) => entry.name === name);
const LABEL_WEB = "41be7cbe738f40df0c75ad7065475e91d6cc2aa4";
const ACCENT_SHADES = [
  "--groovemap-accent-brass-700",
  "--groovemap-accent-brass-tint",
  "--groovemap-accent-oxblood-700",
  "--groovemap-accent-oxblood-tint",
];

// The paragraph the 2026-12-14 ship-readiness review found: it says all four consumers pin one commit.
const OLD_PARAGRAPH = `## Promotion provenance

Public consumer source records in the organization profile, the Pages site, Graph Explorer,
and Operations Console pin Design commit \`41be7cbe738f40df0c75ad7065475e91d6cc2aa4\` (Label web)
and its asset digests. Those records prove which reviewed Design bytes were promoted; they do not
authorize this repository to modify a consumer.
`;

test("the committed record and guide agree with the current Design outputs", () => {
  assert.deepEqual(checkConsumerPins().errors, []);
});

test("the old single-commit paragraph fails the guide check", () => {
  const errors = validateGuide(OLD_PARAGRAPH, record, current);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /generated consumer-pin section/);

  // Even with the generated table present, restating one pinned commit in prose fails.
  const withTable = `${OLD_PARAGRAPH}\n${renderConsumerSection(record, current)}\n`;
  const prose = validateGuide(withTable, record, current);
  assert.ok(prose.some((error) => /names consumer-pinned Design commit 41be7cbe738f40df0c75ad7065475e91d6cc2aa4 outside/.test(error)), prose.join("\n"));
  assert.ok(validateGuide(withTable.replace(LABEL_WEB, "41be7cb"), record, current).some((error) => /41be7cb outside/.test(error)));
});

test("the old claim, recorded as data, no longer matches the guide", () => {
  const claim = clone();
  const labelWebTokens = record.tokenSets[0].sha256;
  for (const entry of claim.consumers) {
    entry.designCommit = LABEL_WEB;
    entry.assets = entry.assets.map((asset) => (asset.name === "tokens.css" ? { ...asset, sha256: labelWebTokens } : asset));
  }
  assert.deepEqual(validateConsumerRecord(claim, current), []);
  assert.ok(validateGuide(guide, claim, current).some((error) => /differs from brand\/consumers\.json/.test(error)));
});

test("the guide states each consumer's own pin and the four tokens f7bdc4b added", () => {
  const section = extractGeneratedSection(guide).text;
  assert.equal(section, renderConsumerSection(record, current));
  assert.match(section, /\| Graph Explorer \| .* \| `46763e4` \| `92f0d76c` \(current\) \| `site\.webmanifest` \(1 of 12\) \|/);
  assert.match(section, /\| Pages site \| .* \| `41be7cb` \| `beb1fa23` \| `site\.webmanifest`, `tokens\.css` \(2 of 8\) \|/);
  assert.match(section, /\| Operations Console \| .* \| `41be7cb` \| `beb1fa23` \| `site\.webmanifest`, `tokens\.css` \(2 of 12\) \|/);
  assert.match(section, /\| Organization profile \| .* \| `41be7cb` \| not vendored \| none of 3 \|/);
  assert.match(section, /\| `f7bdc4b` \| 2026-11-10 \| .*Added four tokens: `--groovemap-accent-brass-700`, `--groovemap-accent-brass-tint`, `--groovemap-accent-oxblood-700`, and `--groovemap-accent-oxblood-tint`\./);
  assert.match(section, /Pages site and Operations Console vendor `tokens\.css` `beb1fa23`, one token set behind the current one\. They lack the four tokens `f7bdc4b` added:/);
});

test("the recorded pins are the ones each consumer's source record holds", () => {
  assert.equal(consumer(record, "Graph Explorer").designCommit, "46763e413dcd326a5b44e68a48b82bb9278b67eb");
  for (const name of ["Organization profile", "Pages site", "Operations Console"]) assert.equal(consumer(record, name).designCommit, LABEL_WEB);
  assert.equal(assetMap(consumer(record, "Graph Explorer").assets)["tokens.css"], current.assets["tokens.css"]);
  assert.notEqual(assetMap(consumer(record, "Pages site").assets)["tokens.css"], current.assets["tokens.css"]);
  assert.deepEqual(tokenDrift(record.tokenSets, assetMap(consumer(record, "Operations Console").assets)["tokens.css"]), { missing: ACCENT_SHADES, retired: [] });
});

test("a tokens.css change fails until its token set is recorded", () => {
  const changed = { ...current, assets: { ...current.assets, "tokens.css": "0".repeat(64) } };
  assert.ok(validateConsumerRecord(record, changed).some((error) => /current tokens\.css is 0{64}/.test(error)));
});

test("recorded token changes are replayed against the current tokens.css", () => {
  const without = { ...current, tokenNames: current.tokenNames.filter((name) => name !== ACCENT_SHADES[0]) };
  assert.ok(validateConsumerRecord(record, without).some((error) => error.includes(`${ACCENT_SHADES[0]} was added`)));
  const stillMint = { ...current, tokenNames: [...current.tokenNames, "--groovemap-mint"] };
  assert.ok(validateConsumerRecord(record, stillMint).some((error) => error.includes("--groovemap-mint was removed")));
  const unsorted = clone();
  unsorted.tokenSets[1].added = [...ACCENT_SHADES].reverse();
  assert.ok(validateConsumerRecord(unsorted, current).some((error) => /added must be sorted/.test(error)));
});

test("a consumer's vendored tokens.css must be a recorded token set and its assets ones Design produces", () => {
  const unknown = clone();
  consumer(unknown, "Pages site").assets.find((asset) => asset.name === "tokens.css").sha256 = "1".repeat(64);
  assert.ok(validateConsumerRecord(unknown, current).some((error) => /Pages site\) pins tokens\.css 1{64}, which no recorded token set produced/.test(error)));
  const foreign = clone();
  consumer(foreign, "Organization profile").assets.push({ name: "zz-unknown.svg", sha256: "2".repeat(64) });
  assert.ok(validateConsumerRecord(foreign, current).some((error) => /vendors zz-unknown\.svg, which Design does not produce/.test(error)));
  const shortCommit = clone();
  consumer(shortCommit, "Graph Explorer").designCommit = "46763e4";
  assert.ok(validateConsumerRecord(shortCommit, current).some((error) => /designCommit must be the full Design commit/.test(error)));
});

test("a hand-edited table fails the guide check", () => {
  const edited = guide.replace("`46763e4`", "`41be7cb`");
  assert.notEqual(edited, guide);
  assert.ok(validateGuide(edited, record, current).some((error) => /differs from brand\/consumers\.json/.test(error)));
  assert.equal(validateGuide(guide.replace(END_MARKER, ""), record, current).length, 1);
  assert.equal(validateGuide(`${guide}\n${BEGIN_MARKER}\n${END_MARKER}\n`, record, current).length, 1);
});

test("replacing the generated section keeps the surrounding prose", () => {
  const skeleton = `before\n\n${BEGIN_MARKER}\n${END_MARKER}\n\nafter\n`;
  const rendered = replaceGeneratedSection(skeleton, renderConsumerSection(record, current));
  assert.ok(rendered.startsWith("before\n\n"));
  assert.ok(rendered.endsWith("\n\nafter\n"));
  assert.deepEqual(validateGuide(rendered, record, current), []);
  assert.throws(() => replaceGeneratedSection("no markers", "x"), /exactly one generated consumer-pin section/);
});

test("token drift nets out tokens added and later removed", () => {
  const sets = [
    { sha256: "a", added: [], removed: [] },
    { sha256: "b", added: ["--groovemap-x", "--groovemap-y"], removed: ["--groovemap-old"] },
    { sha256: "c", added: ["--groovemap-old"], removed: ["--groovemap-y"] },
  ];
  assert.deepEqual(tokenDrift(sets, "a"), { missing: ["--groovemap-x"], retired: [] });
  assert.deepEqual(tokenDrift(sets, "b"), { missing: ["--groovemap-old"], retired: ["--groovemap-y"] });
  assert.deepEqual(tokenDrift(sets, "c"), { missing: [], retired: [] });
});

test("both consumer record formats yield the pinned commit and asset digests", () => {
  const design = "https://github.com/groovemap-music/design";
  const commit = "a".repeat(40);
  assert.deepEqual(
    pinFromRecord("provenance", {
      canonicalRepository: design,
      canonicalRevision: commit,
      assets: [
        { destination: "public/site.webmanifest", sha256: "c".repeat(64), source: "brand/assets/site.webmanifest" },
        { destination: "public/brand/favicon.svg", sha256: "b".repeat(64), source: "brand/assets/favicon.svg" },
      ],
    }),
    { designCommit: commit, assets: [{ name: "favicon.svg", sha256: "b".repeat(64) }, { name: "site.webmanifest", sha256: "c".repeat(64) }] },
  );
  assert.deepEqual(
    pinFromRecord("source", { producer_repository: design, producer_commit: commit, assets: { "tokens.css": "d".repeat(64) } }),
    { designCommit: commit, assets: [{ name: "tokens.css", sha256: "d".repeat(64) }] },
  );
  assert.throws(() => pinFromRecord("source", { producer_repository: "https://example.invalid/other", producer_commit: commit }), /Design repository/);
  assert.throws(() => pinFromRecord("provenance", { canonicalRepository: design, assets: [{ source: "elsewhere/x.svg" }] }), /non-Design asset source/);
  assert.throws(() => pinFromRecord("yaml", {}), /unknown consumer record format/);
});

test("token names are read from custom property declarations only", () => {
  assert.deepEqual(parseTokenNames(":root {\n  --groovemap-b: #000;\n  --groovemap-a: #fff;\n  color: var(--groovemap-c);\n}\n"), ["--groovemap-a", "--groovemap-b"]);
});

test("the stated asset counts come from the checksum manifest", () => {
  const counts = brandCounts(loadCurrent().assets);
  assert.equal(counts.source + counts.raster, counts.total);
  const text = "the <!-- brand-count:total -->25<!-- /brand-count -->-asset set, <!-- brand-count:raster -->1<!-- /brand-count --> raster";
  assert.equal(replaceBrandCounts(text, counts, "x.md"), text.replace("25", counts.total).replace(">1<", `>${counts.raster}<`));
  assert.throws(() => replaceBrandCounts("the 25-asset set", counts, "x.md"), /must state the brand asset count between brand-count markers/);
  assert.throws(() => replaceBrandCounts("<!-- brand-count:svg -->1<!-- /brand-count -->", counts, "x.md"), /unknown brand count: svg/);
});
