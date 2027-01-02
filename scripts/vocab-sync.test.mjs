// SPDX-License-Identifier: MIT

// The generated copies of the vocabularies, and the consumer pins the promotion records are generated from.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { ROOT, sha256 } from "./tooling.mjs";
import { EVENT_ADR, replaceEnum, staleCopies, syncAdrList, vocabularyCopies } from "./vocab-sync.mjs";
import { loadVocabularyConsumers, pinsFromRecord, unprovenPins, validateVocabularyConsumers } from "./vocabulary-consumers.mjs";

const COMMIT = "a".repeat(40);
const DIGEST = "b".repeat(64);

function withScratch(body) {
  const scratch = mkdtempSync(join(tmpdir(), "vocab-sync-"));
  try {
    for (const path of ["taxonomy", EVENT_ADR]) {
      mkdirSync(dirname(join(scratch, path)), { recursive: true });
      cpSync(join(ROOT, path), join(scratch, path), { recursive: true });
    }
    return body(scratch);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

test("every generated copy in this checkout is byte-identical to what the sync writes", () => {
  assert.deepEqual(staleCopies(ROOT), []);
  for (const [path, text] of vocabularyCopies(ROOT)) assert.equal(readFileSync(join(ROOT, path), "utf8"), text, path);
});

test("a stale copy of any kind fails and names the recipe", () => {
  withScratch((scratch) => {
    for (const [path, from, to] of [
      ["taxonomy/events/v1/event-envelope.schema.json", '        "fit.hidden",\n', ""],
      ["taxonomy/events/v1/impression.schema.json", '"fit", ', ""],
      [EVENT_ADR, "fit.hidden\n", ""],
      ["taxonomy/vocabularies.sha256", /^[a-f0-9]{64}/, "0".repeat(64)],
      ["taxonomy/media/v1/contract.sha256", /^[a-f0-9]{64}/, "0".repeat(64)],
      ["taxonomy/identity/README.md", /(SHA-256\n`)[a-f0-9]{64}/, `$1${"0".repeat(64)}`],
      ["taxonomy/identity/README.md", /\/commit\/[a-f0-9]{40}/, `/commit/${"f".repeat(40)}`],
      ["taxonomy/events/README.md", /\d+ of (\d+) fixtures/, "0 of $1 fixtures"],
    ]) {
      const original = readFileSync(join(scratch, path), "utf8");
      const edited = original.replace(from, to);
      assert.notEqual(edited, original, path);
      writeFileSync(join(scratch, path), edited);
      assert.ok(staleCopies(scratch).includes(`${path} is a stale copy; run \`just vocab-sync\` and review the change`), path);
      writeFileSync(join(scratch, path), original);
    }
    const readme = join(scratch, "taxonomy/media/README.md");
    const pinned = loadVocabularyConsumers(scratch).consumers[0].pins[0].commit.slice(0, 7);
    writeFileSync(readme, `${readFileSync(readme, "utf8")}\nConsumers pin ${pinned}.\n`);
    assert.match(staleCopies(scratch).join("\n"), new RegExp(`names consumer-pinned Design commit ${pinned} outside the generated promotion record`));
  });
});

test("after a vocabulary change the promotion record says who is behind", () => {
  withScratch((scratch) => {
    const path = join(scratch, "taxonomy/events/v1/event-types.json");
    writeFileSync(path, `${readFileSync(path, "utf8")}\n`);
    const readme = vocabularyCopies(scratch).get("taxonomy/events/README.md");
    const pin = loadVocabularyConsumers(scratch).consumers.find((consumer) => consumer.contract === "events").pins.find((candidate) => candidate.path.endsWith("/event-types.json"));
    assert.match(readme, new RegExp(`\`${pin.sha256.slice(0, 8)}\` at \\[\`${pin.commit.slice(0, 7)}\`\\]\\([^)]*\\) \\(behind\\)`));
    assert.ok(readme.includes(sha256(readFileSync(path))));
  });
});

test("an enumeration keeps its layout, and the ADR's newest list takes the types no earlier list names", () => {
  assert.equal(replaceEnum('{ "x": { "enum": ["a", "b"] } }', "x", ["a", "c", "b"], "f"), '{ "x": { "enum": ["a", "c", "b"] } }');
  assert.equal(replaceEnum('"x": {\n  "enum": [\n    "a"\n  ]\n}', "x", ["a", "b"], "f"), '"x": {\n  "enum": [\n    "a",\n    "b"\n  ]\n}');
  assert.throws(() => replaceEnum("{}", "x", ["a"], "f.json"), /f\.json declares no x enumeration/);
  const adr = "```\na.one\n```\ntext\n```\nb.one\n```\nend\n";
  assert.equal(syncAdrList(adr, ["a.one", "a.two", "b.one"]), "```\na.one\n```\ntext\n```\na.two\nb.one\n```\nend\n");
});

test("pins are read from each record layout the consumers use", () => {
  const path = "taxonomy/media/v1/media-taxonomy.json";
  const contract = "taxonomy/media/v1/contract.sha256";
  const other = "c".repeat(40);
  const pin = { path, commit: COMMIT, sha256: DIGEST };
  assert.deepEqual(pinsFromRecord({ repository: "groovemap-music/design", commit: COMMIT, files: [{ path, vendored_as: "x", sha256: DIGEST }] }), [pin]);
  assert.deepEqual(pinsFromRecord({ source: "design", commit: COMMIT, files: { "x.json": { path, sha256: DIGEST } } }), [pin]);
  const both = [{ path: contract, commit: other, sha256: DIGEST }, pin];
  assert.deepEqual(pinsFromRecord({ repository: "groovemap-music/design", ...pin, contract: { commit: other, path: contract, sha256: DIGEST } }), both);
  assert.deepEqual(pinsFromRecord({ vocabularies: [{ source: "design", ...pin }], contracts: [{ source: "design", path: contract, commit: other, sha256: DIGEST }] }), both);
  assert.deepEqual(pinsFromRecord({ source: "design", ...pin, contract_path: contract, contract_sha256: DIGEST }), [{ ...both[0], commit: COMMIT }, pin]);
  assert.throws(() => pinsFromRecord({ source: "design", path, commit: "main", sha256: DIGEST }), /at no full Design commit/);
  assert.throws(() => pinsFromRecord({ source: "design", path, commit: COMMIT }), /with no SHA-256/);
  assert.throws(() => pinsFromRecord({ source: "elsewhere", ...pin }), /names elsewhere, not the Design repository/);
});

test("the consumer record is validated", () => {
  const record = loadVocabularyConsumers(ROOT);
  const errorsAfter = (change) => {
    const copy = structuredClone(record);
    change(copy);
    return validateVocabularyConsumers(copy).join("\n");
  };
  assert.equal(errorsAfter(() => {}), "");
  assert.match(errorsAfter((copy) => (copy.observed = "today")), /observed must be/);
  assert.match(errorsAfter((copy) => (copy.consumers[0].revision = "main")), /revision must be the full consumer commit/);
  assert.match(errorsAfter((copy) => (copy.consumers[0].pins = [])), /does not pin taxonomy\/media\/v1\/media-taxonomy\.json/);
  assert.match(errorsAfter((copy) => copy.consumers.push(copy.consumers[0])), /is listed twice/);
  assert.match(errorsAfter((copy) => (copy.consumers = copy.consumers.filter((entry) => entry.contract !== "identity"))), /no consumer of the identity contract/);
});

// A small repository of its own, so the proof does not depend on how this checkout was cloned.
test("a pinned commit must be an ancestor of HEAD that holds the pinned bytes, and a shallow clone says what it lacks", () => {
  const scratch = mkdtempSync(join(tmpdir(), "vocab-pins-"));
  const environment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
  const git = (directory, ...args) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: directory, encoding: "utf8", env: environment, stdio: ["ignore", "pipe", "ignore"] }).trim();
  try {
    const source = join(scratch, "source");
    mkdirSync(source);
    git(source, "init", "--quiet", "--initial-branch=main");
    const commit = (text) => {
      writeFileSync(join(source, "v.json"), text);
      git(source, "add", "v.json");
      git(source, "commit", "--quiet", "--no-verify", "--message", text);
      return git(source, "rev-parse", "HEAD");
    };
    const first = commit("one");
    git(source, "checkout", "--quiet", "-b", "side");
    const side = commit("side");
    git(source, "checkout", "--quiet", "main");
    commit("two");
    const problems = (directory, pin) => unprovenPins(directory, { consumers: [{ repository: "groovemap-music/x", pins: [{ path: "v.json", commit: first, sha256: sha256("one"), ...pin }] }] }).join("\n");
    assert.equal(problems(source, {}), "");
    assert.match(problems(source, { commit: "f".repeat(40) }), /x pins v\.json at Design commit f{40}, which is not in this repository's history/);
    assert.match(problems(source, { commit: side, sha256: sha256("side") }), /which is not an ancestor of HEAD/);
    assert.match(problems(source, { sha256: sha256("two") }), /but Design [a-f0-9]{7} holds/);
    assert.match(problems(source, { path: "w.json" }), /does not hold/);
    git(scratch, "clone", "--quiet", "--depth=1", `file://${source}`, "shallow");
    assert.match(problems(join(scratch, "shallow"), {}), /which this shallow clone does not hold; run `git fetch --unshallow`/);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
