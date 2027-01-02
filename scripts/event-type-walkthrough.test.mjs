// SPDX-License-Identifier: MIT

// Follows "Changing the vocabulary" in taxonomy/events/README.md on a scratch copy of this checkout, exactly as a
// contributor adding an event type would. With every step applied, the gate passes: `just events`, the unit and golden
// tests, and the publication handoff. With any one step left out, the gate fails. So the README lists every edit a new
// type needs, and no other file holds a copy of the set that a new type would outgrow.

import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

import { ROOT, sha256 } from "./tooling.mjs";

const run = promisify(execFile);
const README = "taxonomy/events/README.md";
const BASE = "taxonomy/events/v1";
const THIS_FILE = "scripts/event-type-walkthrough.test.mjs";

// The numbered steps of the README section, by their bold label: "1. **Vocabulary.** Add ..." -> "Vocabulary".
function readmeSteps() {
  const section = readFileSync(join(ROOT, README), "utf8").split(/^## /m).find((part) => part.startsWith("Changing the vocabulary\n")) ?? "";
  return [...section.matchAll(/^\d+\. \*\*([^*]+?)\.\*\* (.*)$/gm)].map((match) => ({ label: match[1] }));
}

// Two additions ADR 0010 allows within version 1: a new verb on an existing surface, and a new surface. Their ids are
// synthetic, so the walkthrough still runs after a real type or surface is added.
const NEW_VERB = {
  name: "a new verb on an existing surface",
  surface: null,
  type: { id: "search.walkthrough_refined", surface: "search", verb: "walkthrough_refined", schema_version: 1, description: "A synthetic new verb on an existing surface.", payload_schema: "#/$defs/walkthrough_refined" },
  payload: { type: "object", additionalProperties: false, required: ["request_id", "filters"], properties: { request_id: { $ref: "#/$defs/uuid" }, filters: { type: "array", uniqueItems: true, items: { type: "string", minLength: 1 } } } },
  example: { request_id: "0192f0c3-0000-7000-8000-00000000d003", filters: ["media_family:vinyl"] },
};
const NEW_SURFACE = {
  name: "a new surface",
  surface: { id: "walkthrough", label: "Walkthrough", description: "A synthetic new surface." },
  type: { id: "walkthrough.opened", surface: "walkthrough", verb: "opened", schema_version: 1, description: "A synthetic type on a new surface.", payload_schema: "#/$defs/walkthrough_opened" },
  payload: { type: "object", additionalProperties: false, required: ["item_id"], properties: { item_id: { $ref: "#/$defs/uuid" } } },
  example: { item_id: "0192f0c3-0000-7000-8000-00000000e001" },
};

function editJson(directory, path, change) {
  const file = join(directory, path);
  const document = JSON.parse(readFileSync(file, "utf8"));
  change(document);
  writeFileSync(file, `${JSON.stringify(document, null, 2)}\n`, "utf8");
}

function editText(directory, path, change) {
  const file = join(directory, path);
  const before = readFileSync(file, "utf8");
  const after = change(before);
  assert.notEqual(after, before, `the walkthrough could not apply its edit to ${path}`);
  writeFileSync(file, after, "utf8");
}

function insertAfter(list, anchor, value) {
  list.splice(list.indexOf(anchor) + 1, 0, value);
}

// The vocabulary as checked in, before the walkthrough edits its copy.
const VOCABULARY = JSON.parse(readFileSync(join(ROOT, BASE, "event-types.json"), "utf8"));

// The type a new one follows: the last type of its surface, or the last type of all for a new surface.
function anchor(addition) {
  return VOCABULARY.event_types.findLast((type) => addition.surface !== null || type.surface === addition.type.surface);
}

function payloadName(type) {
  return type.payload_schema.slice("#/$defs/".length);
}

// `just vocab-sync` in a scratch copy. Its required-file list reads `git ls-files`, so the copy is a repository.
async function syncCopies(directory) {
  const git = ["-c", "user.name=walkthrough", "-c", "user.email=walkthrough@example.invalid"];
  await run("git", [...git, "init", "--quiet"], { cwd: directory });
  await run("git", [...git, "add", "--all"], { cwd: directory });
  await run(process.execPath, ["scripts/vocab-sync.mjs"], { cwd: directory });
}

// One function per README step, keyed by the step's bold label.
const STEPS = {
  Vocabulary(directory, addition) {
    editJson(directory, `${BASE}/event-types.json`, (vocabulary) => {
      if (addition.surface !== null) vocabulary.surfaces.push(addition.surface);
      insertAfter(vocabulary.event_types, vocabulary.event_types.find((type) => type.id === anchor(addition).id), addition.type);
    });
  },
  Payload(directory, addition) {
    editJson(directory, `${BASE}/event-types.json`, (vocabulary) => {
      vocabulary.$defs[payloadName(addition.type)] = addition.payload;
    });
  },
  Fixture(directory, addition) {
    const name = `event-${addition.type.id.replace(/[._]/g, "-")}`;
    const template = JSON.parse(readFileSync(join(directory, BASE, "fixtures", "event-search-query.json"), "utf8"));
    const document = {
      ...template.document,
      event_id: "0192f0a1-0000-7000-8000-0000000000f1",
      event_type: addition.type.id,
      schema_version: addition.type.schema_version,
      idempotency_key: `${addition.type.id}:0192f0a1-0000-7000-8000-00000000a001:1`,
      payload: addition.example,
    };
    const fixture = { name, envelope: "event", valid: true, description: addition.type.description, document };
    writeFileSync(join(directory, BASE, "fixtures", `${name}.json`), `${JSON.stringify(fixture, null, 2)}\n`, "utf8");
  },
  "Golden table"(directory, addition) {
    const { surface, verb, schema_version: version, payload_schema: payload } = addition.type;
    const typeLine = `  [${JSON.stringify(addition.type.id)}, { surface: ${JSON.stringify(surface)}, verb: ${JSON.stringify(verb)}, schema_version: ${version}, payload_schema: ${JSON.stringify(payload)} }],\n`;
    const fields = JSON.stringify(Object.keys(addition.payload.properties));
    const payloadLine = `  [${JSON.stringify(payloadName(addition.type))}, { required: ${JSON.stringify(addition.payload.required)}, properties: ${fields}, additionalProperties: false }],\n`;
    // The golden payload table follows the order in which the types first name each payload.
    const before = anchor(addition);
    const lastPayloadBefore = [...new Set(VOCABULARY.event_types.slice(0, VOCABULARY.event_types.indexOf(before) + 1).map(payloadName))].at(-1);
    editText(directory, "scripts/vocabulary-golden.test.mjs", (text) =>
      text
        .replace(new RegExp(`(\\n  \\[${JSON.stringify(before.id).replace(/[.]/g, "\\.")}, [^\\n]*\\n)`), (line) => line + typeLine)
        .replace(new RegExp(`(\\n  \\[${JSON.stringify(lastPayloadBefore)}, \\{ required: [^\\n]*\\n)`), (line) => line + payloadLine),
    );
  },
  async "Generated copies"(directory) {
    await syncCopies(directory);
  },
  Changelog(directory, addition) {
    const contract = sha256(readFileSync(join(directory, BASE, "contract.sha256")));
    editText(directory, "CHANGELOG.md", (text) => {
      const rows = text.split("\n");
      const last = rows.findLastIndex((line) => line.startsWith("| "));
      const date = rows[last].split("|")[1].trim();
      rows.splice(last + 1, 0, `| ${date} | events | \`${contract}\` | Added \`${addition.type.id}\` (walkthrough). | python-libraries |`);
      return rows.join("\n");
    });
  },
};

// A copy of the working tree as it stands, uncommitted edits included, without history or build output. The file list
// comes from git (tracked plus untracked, minus everything ignored, including .git/info/exclude and a global ignore
// file), so a contributor's private notes or editor folder never reach the copy.
function scratchCopy(source = ROOT) {
  const scratch = mkdtempSync(join(tmpdir(), "event-type-walkthrough-"));
  const listed = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: source, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  for (const file of new Set(listed.split("\0").filter(Boolean))) {
    if (!existsSync(join(source, file))) continue; // deleted in the working tree, still in the index
    mkdirSync(dirname(join(scratch, file)), { recursive: true });
    copyFileSync(join(source, file), join(scratch, file));
  }
  return scratch;
}

test("the scratch copy leaves out locally ignored files and keeps uncommitted ones", async () => {
  const repository = mkdtempSync(join(tmpdir(), "scratch-copy-source-"));
  let copy;
  try {
    const git = (...arguments_) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...arguments_], { cwd: repository });
    git("init", "--quiet");
    writeFileSync(join(repository, "tracked.txt"), "tracked\n");
    git("add", "tracked.txt");
    mkdirSync(join(repository, ".git", "info"), { recursive: true });
    writeFileSync(join(repository, ".git", "info", "exclude"), "private/\n");
    mkdirSync(join(repository, "private"));
    writeFileSync(join(repository, "private", "notes.md"), `${"/" + "Users"}/someone/notes\n`);
    writeFileSync(join(repository, "new.txt"), "untracked but not ignored\n");
    copy = scratchCopy(repository);
    assert.ok(existsSync(join(copy, "tracked.txt")));
    assert.ok(existsSync(join(copy, "new.txt")));
    assert.ok(!existsSync(join(copy, "private")), "a locally ignored folder must not be copied");
    assert.ok(!existsSync(join(copy, ".git")));
  } finally {
    rmSync(repository, { recursive: true, force: true });
    if (copy) rmSync(copy, { recursive: true, force: true });
  }
});

// The gate runs as a contributor would run it: no git environment inherited from a hook or a parent repository, and
// no NODE_TEST_CONTEXT, which would make a nested `node --test` report to this runner instead of failing on its own.
const gateEnvironment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_") && key !== "NODE_TEST_CONTEXT"));

async function gate(directory, { full }) {
  const options = { cwd: directory, env: gateEnvironment, maxBuffer: 64 * 1024 * 1024 };
  const steps = [
    ["just events", [process.execPath, "scripts/validate.mjs", "--events"]],
    ["the golden tables", [process.execPath, "--test", "scripts/vocabulary-golden.test.mjs"]],
  ];
  // The required-file list reads `git ls-files`, so the copy is a repository for every walk.
  const git = ["git", "-c", "user.name=walkthrough", "-c", "user.email=walkthrough@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null"];
  await run(git[0], [...git.slice(1), "init", "--quiet"], options);
  await run(git[0], [...git.slice(1), "add", "--all"], options);
  steps.push(["the required-file list", [process.execPath, "scripts/validate.mjs", "--required-files"]]);
  if (full) {
    await run(git[0], [...git.slice(1), "commit", "--quiet", "--no-verify", "--message", "walkthrough"], options);
    steps.unshift(["the publication handoff", [process.execPath, "scripts/publication-readiness.mjs"]]);
    steps.push(["the unit tests", [process.execPath, "--test", "scripts/validate.test.mjs"]]);
  }
  for (const [name, [command, ...arguments_]] of steps) {
    try {
      await run(command, arguments_, options);
    } catch (error) {
      // The end of the output names the failure; a passing test runner's report above it is noise.
      return { passed: false, failed: name, output: `${error.stdout ?? ""}${error.stderr ?? ""}`.slice(-6000) };
    }
  }
  return { passed: true };
}

async function walk(addition, omit) {
  const directory = scratchCopy();
  try {
    for (const step of readmeSteps()) {
      if (step.label === omit) continue;
      await STEPS[step.label](directory, addition);
    }
    return await gate(directory, { full: omit === null });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("the walkthrough's additions are new to the vocabulary", () => {
  for (const addition of [NEW_VERB, NEW_SURFACE]) {
    assert.ok(!VOCABULARY.event_types.some((type) => type.id === addition.type.id), `${addition.type.id} is already a type`);
    assert.ok(!(payloadName(addition.type) in VOCABULARY.$defs), `${payloadName(addition.type)} is already a payload`);
    if (addition.surface !== null) assert.ok(!VOCABULARY.surfaces.some((surface) => surface.id === addition.surface.id), `${addition.surface.id} is already a surface`);
  }
});

test("the README's steps for a new event type are the steps this walkthrough applies", () => {
  const labels = readmeSteps().map((step) => step.label);
  assert.deepEqual(labels, Object.keys(STEPS), `${README} "Changing the vocabulary" and ${THIS_FILE} must list the same steps in the same order`);
});

test("a new event type takes four hand-edited files; the sync writes every other changed file", async () => {
  const directory = scratchCopy();
  try {
    const snapshot = () => Object.fromEntries(execFileSync("git", ["ls-files", "-z", "--cached", "--others"], { cwd: directory, encoding: "utf8" }).split("\0").filter(Boolean).map((path) => [path, sha256(readFileSync(join(directory, path)))]));
    await syncCopies(directory);
    const start = snapshot();
    const byHand = new Set();
    const bySync = new Set();
    let before = start;
    for (const { label } of readmeSteps()) {
      await STEPS[label](directory, NEW_SURFACE);
      const after = snapshot();
      for (const path of Object.keys(after)) if (after[path] !== before[path]) (label === "Generated copies" ? bySync : byHand).add(path);
      before = after;
    }
    assert.deepEqual([...byHand].sort(), ["CHANGELOG.md", "scripts/vocabulary-golden.test.mjs", `${BASE}/event-types.json`, `${BASE}/fixtures/event-walkthrough-opened.json`].sort());
    assert.deepEqual([...bySync].sort(), [
      "docs/adr/0010-first-party-events-consent-and-deletion.md",
      "scripts/required-files.txt",
      README,
      `${BASE}/contract.sha256`,
      `${BASE}/event-envelope.schema.json`,
      `${BASE}/impression.schema.json`,
      "taxonomy/vocabularies.sha256",
    ].sort());
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

for (const addition of [NEW_VERB, NEW_SURFACE]) {
  test(`following the README for ${addition.name} passes the gate`, async () => {
    const result = await walk(addition, null);
    assert.ok(result.passed, `${addition.type.id}: ${result.failed} failed after every README step:\n${result.output}`);
  });
}

test("leaving out any one README step fails the gate", { concurrency: 4 }, async (t) => {
  const walks = [];
  for (const step of readmeSteps()) {
    for (const addition of [NEW_VERB, NEW_SURFACE]) {
      walks.push(
        t.test(`${addition.type.id} without "${step.label}"`, async () => {
          const result = await walk(addition, step.label);
          assert.equal(result.passed, false, `${addition.type.id} passed the gate without the README step "${step.label}", so the step is not needed or not checked`);
          // The README says which part of the gate catches a missing step: the golden tables for the golden table,
          // `just events` for every other step. A missing sync names the recipe that does it.
          assert.equal(result.failed, step.label === "Golden table" ? "the golden tables" : "just events", result.output);
          if (step.label === "Generated copies") assert.match(result.output, /just vocab-sync/);
        }),
      );
    }
  }
  await Promise.all(walks);
});
