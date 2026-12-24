// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import test from "node:test";
import { comparePin, parseAutomationPin, tagCommit } from "./verify-automation-pin.mjs";

const SHA = "8e00573c94eac5e4f9a5cad6b989b51f6572fde5";
const TAG_OBJECT = "1127a8f8a7e9a9202bbe69aed94aa52ffb01795a";
const OTHER = "0123456789abcdef0123456789abcdef01234567";
const LISTING = `${TAG_OBJECT}\trefs/tags/v0.1.0\n${SHA}\trefs/tags/v0.1.0^{}\n`;
const workflow = (pin) => `jobs:\n  required:\n    uses: groovemap-music/automation/.github/workflows/reusable-ci.yml@${pin}\n`;

test("parseAutomationPin reads the sha and tag, and refuses malformed pins", () => {
  assert.deepEqual(parseAutomationPin(workflow(`${SHA} # v0.1.0`)), { sha: SHA, tag: "v0.1.0" });
  assert.match(parseAutomationPin(workflow(SHA)).error, /release comment/);
  assert.match(parseAutomationPin("name: CI\n").error, /no groovemap-music\/automation/);
});

test("tagCommit prefers the peeled commit of an annotated tag", () => {
  assert.equal(tagCommit(LISTING, "v0.1.0"), SHA);
  assert.equal(tagCommit(`${SHA}\trefs/tags/v0.2.0\n`, "v0.2.0"), SHA);
  assert.equal(tagCommit(LISTING, "v0.1.1"), null);
});

test("comparePin passes only for the commit the tag points to", () => {
  assert.equal(comparePin({ sha: SHA, tag: "v0.1.0" }, LISTING), null);
  assert.match(comparePin({ sha: OTHER, tag: "v0.1.0" }, LISTING), /is not the commit v0\.1\.0 points to/);
  assert.match(comparePin({ sha: TAG_OBJECT, tag: "v0.1.0" }, LISTING), /is not the commit/);
  assert.match(comparePin({ sha: SHA, tag: "v9.9.9" }, LISTING), /does not exist/);
});
