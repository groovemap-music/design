// SPDX-License-Identifier: MIT

// Follows "Changing the vocabulary" in taxonomy/media/README.md on a scratch copy of this checkout, as a contributor
// adding one upstream Discogs format name would: the vocabulary, a fixture the reference mapper produces, the golden
// table, the reviewed digest, the promotion record, the contract manifest, a CHANGELOG.md line, and the required-file
// list. With every step applied, the unit tests and the media gate pass, so no test freezes today's fixture count,
// manifest size or vocabulary digest. With the fixture, the contract manifest or the changelog line left out, they fail.

import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

import { mapFixtureInput } from "./media-mapper.mjs";
import { ROOT, sha256 } from "./tooling.mjs";
import { readPromotionRecord } from "./vocabulary-digests.mjs";

const run = promisify(execFile);
const README = "taxonomy/media/README.md";
const BASE = "taxonomy/media/v1";
const VOCABULARY = `${BASE}/media-taxonomy.json`;

// A synthetic upstream format name, so the walkthrough still runs after a real one is added.
const FORMAT = "Walkthrough Tape";
const MEDIUM = "tape_cassette";

function editText(directory, path, change) {
  const file = join(directory, path);
  const before = readFileSync(file, "utf8");
  const after = change(before);
  assert.notEqual(after, before, `the walkthrough could not apply its edit to ${path}`);
  writeFileSync(file, after, "utf8");
}

function compareByCodePoint(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

const STEPS = {
  Vocabulary(directory) {
    const file = join(directory, VOCABULARY);
    const taxonomy = JSON.parse(readFileSync(file, "utf8"));
    const formats = { ...taxonomy.discogs.formats, [FORMAT]: { medium: MEDIUM } };
    taxonomy.discogs.formats = Object.fromEntries(Object.entries(formats).sort(([left], [right]) => compareByCodePoint(left, right)));
    writeFileSync(file, `${JSON.stringify(taxonomy, null, 2)}\n`, "utf8");
  },
  Fixture(directory) {
    const taxonomy = JSON.parse(readFileSync(join(directory, VOCABULARY), "utf8"));
    const fixture = {
      name: "discogs-walkthrough-tape",
      provider: "discogs",
      description: "A synthetic new Discogs format name, routed by the vocabulary alone.",
      input: { formats: [{ name: FORMAT, qty: "1" }] },
    };
    fixture.expected = mapFixtureInput(taxonomy, fixture);
    writeFileSync(join(directory, BASE, "fixtures", "discogs-walkthrough-tape.json"), `${JSON.stringify(fixture, null, 2)}\n`, "utf8");
  },
  "Golden table"(directory) {
    const keys = Object.keys(JSON.parse(readFileSync(join(directory, VOCABULARY), "utf8")).discogs.formats);
    const before = keys[keys.indexOf(FORMAT) - 1];
    editText(directory, "scripts/vocabulary-golden.test.mjs", (text) =>
      text.replace(new RegExp(`(\\n  \\[${JSON.stringify(before)}, [^\\n]*\\n)`), (line) => `${line}  [${JSON.stringify(FORMAT)}, { medium: ${JSON.stringify(MEDIUM)} }],\n`),
    );
  },
  "Reviewed digests"(directory) {
    editText(directory, "taxonomy/vocabularies.sha256", (text) =>
      text.replace(/^[0-9a-f]{64}( {2}(taxonomy\/media\/v1\/[^\n]+))$/gm, (_, rest, path) => `${sha256(readFileSync(join(directory, path)))}${rest}`),
    );
  },
  "Promotion record"(directory) {
    editText(directory, README, (text) => text.replaceAll(readPromotionRecord(text), sha256(readFileSync(join(directory, VOCABULARY)))));
  },
  async "Contract manifest"(directory) {
    await run(process.execPath, ["scripts/contract-manifests.mjs", "--write"], { cwd: directory });
  },
  Changelog(directory) {
    const contract = sha256(readFileSync(join(directory, BASE, "contract.sha256")));
    editText(directory, "CHANGELOG.md", (text) => {
      const rows = text.split("\n");
      const last = rows.findLastIndex((line) => line.startsWith("| "));
      const date = rows[last].split("|")[1].trim();
      rows.splice(last + 1, 0, `| ${date} | media | \`${contract}\` | Added the Discogs format \`${FORMAT}\` (walkthrough). | python-libraries |`);
      return rows.join("\n");
    });
  },
  async "Required files"(directory) {
    const git = ["git", "-c", "user.name=walkthrough", "-c", "user.email=walkthrough@example.invalid"];
    await run(git[0], [...git.slice(1), "init", "--quiet"], { cwd: directory });
    await run(git[0], [...git.slice(1), "add", "--all"], { cwd: directory });
    await run(process.execPath, ["scripts/sync-required-files.mjs"], { cwd: directory });
  },
};

// A copy of the working tree as it stands, built from git's file list (tracked plus untracked, minus everything
// ignored), so a contributor's private notes or editor folder never reach the copy.
function scratchCopy(source = ROOT) {
  const scratch = mkdtempSync(join(tmpdir(), "media-format-walkthrough-"));
  const listed = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: source, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  for (const file of new Set(listed.split("\0").filter(Boolean))) {
    if (!existsSync(join(source, file))) continue;
    mkdirSync(dirname(join(scratch, file)), { recursive: true });
    copyFileSync(join(source, file), join(scratch, file));
  }
  return scratch;
}

const gateEnvironment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_") && key !== "NODE_TEST_CONTEXT"));

async function gate(directory) {
  const options = { cwd: directory, env: gateEnvironment, maxBuffer: 64 * 1024 * 1024 };
  const git = ["git", "-c", "user.name=walkthrough", "-c", "user.email=walkthrough@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null"];
  await run(git[0], [...git.slice(1), "init", "--quiet"], options);
  await run(git[0], [...git.slice(1), "add", "--all"], options);
  await run(git[0], [...git.slice(1), "commit", "--quiet", "--no-verify", "--message", "walkthrough"], options);
  const steps = [
    ["the media gate", [process.execPath, "scripts/validate.mjs", "--taxonomy"]],
    ["the golden tables", [process.execPath, "--test", "scripts/vocabulary-golden.test.mjs"]],
    ["the required-file list", [process.execPath, "scripts/validate.mjs", "--required-files"]],
    ["the contract tests", [process.execPath, "--test", "scripts/contract-manifests.test.mjs"]],
    ["the unit tests", [process.execPath, "--test", "scripts/validate.test.mjs"]],
  ];
  for (const [name, [command, ...arguments_]] of steps) {
    try {
      await run(command, arguments_, options);
    } catch (error) {
      return { passed: false, failed: name, output: `${error.stdout ?? ""}${error.stderr ?? ""}`.slice(-6000) };
    }
  }
  return { passed: true };
}

async function walk(omit) {
  const directory = scratchCopy();
  try {
    for (const label of Object.keys(STEPS)) {
      if (label !== omit) await STEPS[label](directory);
    }
    return await gate(directory);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("the walkthrough's format is new to the media vocabulary", () => {
  const taxonomy = JSON.parse(readFileSync(join(ROOT, VOCABULARY), "utf8"));
  assert.ok(!(FORMAT in taxonomy.discogs.formats), `${FORMAT} is already a Discogs format`);
  assert.ok(taxonomy.media.some((medium) => medium.id === MEDIUM), `${MEDIUM} is a canonical medium`);
});

test("the media README names the steps this walkthrough applies", () => {
  const section = readFileSync(join(ROOT, README), "utf8").split(/^## /m).find((part) => part.startsWith("Changing the vocabulary\n")) ?? "";
  for (const pattern of [/golden table/, /taxonomy\/vocabularies\.sha256/, /promotion record/, /contract-manifests\.mjs --write/, /CHANGELOG\.md/, /fixture/, /sync-required-files/]) {
    assert.match(section, pattern, `${README} "Changing the vocabulary" must mention ${pattern}`);
  }
});

test("following the README for one new Discogs format passes the gate", async () => {
  const result = await walk(null);
  assert.ok(result.passed, `${result.failed} failed after every README step:\n${result.output}`);
});

test("leaving out the contract manifest, the changelog line, or the reviewed digest fails the gate", { concurrency: 3 }, async (t) => {
  const expected = { "Contract manifest": "the media gate", Changelog: "the media gate", "Reviewed digests": "the media gate", "Promotion record": "the media gate" };
  await Promise.all(
    Object.entries(expected).map(([label, failed]) =>
      t.test(`without "${label}"`, async () => {
        const result = await walk(label);
        assert.equal(result.passed, false, `the gate passed without the README step "${label}"`);
        assert.equal(result.failed, failed, result.output);
      }),
    ),
  );
});
