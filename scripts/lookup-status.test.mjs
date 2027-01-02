// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { BLOCK_FILES, LOOKUP, checkStatus, statusBlock } from "./lookup-status.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const real = (file) => readFileSync(resolve(ROOT, file), "utf8");
const lookup = () => JSON.parse(real(LOOKUP));
const withFile = (file, text, json) => (name) => (name === file ? text : name === LOOKUP && json ? JSON.stringify(json) : real(name));

test("the committed READMEs agree with the lookup JSON", () => {
  assert.deepEqual(checkStatus(), []);
});

test("the draft block states the counts from the JSON and how to review", () => {
  const block = statusBlock(lookup(), "");
  const { counts } = lookup();
  assert.match(block, new RegExp(`${counts.reviewed} of ${counts.pending.toLocaleString("en-US")} model-proposed rows are reviewed`));
  assert.match(block, /just tag-review/);
  assert.match(block, /not publishable/);
});

test("the front page's block is one line that links to the block with the steps", () => {
  const lines = statusBlock(lookup(), BLOCK_FILES["README.md"]).split("\n").slice(1, -1);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /is a draft and is not publishable/);
  assert.match(lines[0], /\]\(taxonomy\/mb-tag-genre\/README\.md\)/);
});

test("the old top README, with no status block and a 'reviewed lookup' row, fails", () => {
  const old = real("README.md").replace(/<!-- mb-tag-genre-status:start[\s\S]*?:end -->\n/, "").replace("The MusicBrainz tag to Discogs genre and style lookup (v1 is a draft, not publishable: see the status notice at the top)", "The reviewed MusicBrainz tag to Discogs genre and style lookup");
  const errors = checkStatus(withFile("README.md", old));
  assert.ok(errors.some((e) => /README\.md: missing the generated/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /presents the lookup as published/.test(e)), errors.join("\n"));
});

test("a drifted count in a block or in prose fails", () => {
  const json = lookup();
  json.counts.reviewed = 10;
  json.counts.pending = 4405;
  assert.ok(checkStatus(withFile("README.md", real("README.md"), json)).some((e) => /differs from/.test(e)));
  const prose = `${real("docs/README.md")}\nThe mb-tag-genre lookup has 4,000 pending rows.\n`;
  assert.ok(checkStatus(withFile("docs/README.md", prose)).some((e) => /says 4,000 pending rows/.test(e)));
});

test("a file that claims published fails while publishable is false, and a draft note passes", () => {
  const bad = `${real("docs/README.md")}\nThe mb-tag-genre lookup is published.\n`;
  assert.ok(checkStatus(withFile("docs/README.md", bad)).some((e) => /presents the lookup as published/.test(e)));
  const ok = `${real("docs/README.md")}\nThe mb-tag-genre lookup is a draft and not published.\n`;
  assert.deepEqual(checkStatus(withFile("docs/README.md", ok)), []);
});

test("flipping the JSON to publishable makes the draft block stale", () => {
  const json = lookup();
  json.publishable = true;
  assert.ok(Object.keys(BLOCK_FILES).every((file) => checkStatus(withFile(file, real(file), json)).some((e) => e.startsWith(file))));
});
