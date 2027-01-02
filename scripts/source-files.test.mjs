// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { lintProblems } from "./lint.mjs";
import { isSourceFile, missingLicenseHeaders, requiredGroupProblems, requiredListProblems, sourceFiles, syncedRequiredList } from "./source-files.mjs";

const SCRIPTS = resolve(fileURLToPath(import.meta.url), "..");
const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
const scratch = mkdtempSync(join(realpathSync(tmpdir()), "source-files-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

// A throwaway git tree holding the given files, tracked as soon as it is built.
function tree(files, { scripts = false } = {}) {
  const root = mkdtempSync(join(scratch, "tree-"));
  if (scripts) cpSync(SCRIPTS, join(root, "scripts"), { recursive: true });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(resolve(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  for (const args of [["init", "-q"], ["add", "-A"]]) spawnSync("git", args, { cwd: root });
  return root;
}

const HEADER = "// SPDX-License-Identifier: MIT\n";

test("source files come from git ls-files, whatever directory they are in", () => {
  const root = tree({
    "scripts/new-tool.mjs": HEADER,
    "scripts/new_tool.py": "#!/usr/bin/env python3\n# SPDX-License-Identifier: MIT\n",
    "docs/spikes/gm-x/scripts/run.py": "print(1)\n",
    "docs/spikes/gm-x/results/eval.json": "{}\n",
    "docs/README.md": "text\n",
    Justfile: "# SPDX-License-Identifier: MIT\n",
  });
  assert.deepEqual(sourceFiles(root).sort(), ["Justfile", "docs/spikes/gm-x/scripts/run.py", "scripts/new-tool.mjs", "scripts/new_tool.py"]);
  assert.equal(isSourceFile("docs/spikes/gm-x/results/eval.json"), false);
});

test("a new script without the licence header fails the licence check, and a header on line 2 passes", () => {
  const root = tree({
    "scripts/headed.mjs": HEADER,
    "scripts/shebang.py": "#!/usr/bin/env python3\n# SPDX-License-Identifier: MIT\n",
    "scripts/bare.mjs": "export {};\n",
    "scripts/bare.py": "print(1)\n",
    "scripts/buried.mjs": "export {};\n\n\n\n// SPDX-License-Identifier: MIT\n",
  });
  assert.deepEqual(missingLicenseHeaders(root).sort(), ["scripts/bare.mjs", "scripts/bare.py", "scripts/buried.mjs"]);
});

test("the licence gate names an unlicensed new script in a copy of this repository's scripts", () => {
  const root = tree({ "scripts/new-gate.mjs": "export {};\n" }, { scripts: true });
  for (const name of ["LICENSE", "NOTICE"]) cpSync(resolve(SCRIPTS, "..", name), join(root, name));
  spawnSync("git", ["add", "-A"], { cwd: root });
  const result = spawnSync(process.execPath, ["scripts/validate.mjs", "--license"], { cwd: root, encoding: "utf8", env });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /scripts\/new-gate\.mjs is missing MIT license metadata/);
});

test("a missing, gapped or absent required group is reported, and a complete one is not", () => {
  const complete = [
    "docs/adr/0001-first.md",
    "docs/adr/0002-second.md",
    "docs/audits/review-2026-11-09.md",
    "taxonomy/events/v1/fixtures/event-fit-shown.json",
    "taxonomy/events/v1/fixtures/event-search-query.json",
    "scripts/validate.mjs",
  ];
  assert.deepEqual(requiredGroupProblems(complete), []);
  const gapped = [...complete, "docs/adr/0004-fourth.md"];
  assert.match(requiredGroupProblems(gapped).join("\n"), /architecture decisions are numbered 1, 2, 4: expected 3 and found 4/);
  assert.match(requiredGroupProblems(complete.filter((path) => !path.includes("audits"))).join("\n"), /no tracked dated audits/);
  assert.match(requiredGroupProblems(complete.filter((path) => !path.includes("event-fit"))).join("\n"), /no tracked event-fit fixtures/);
});

test("lint reports a syntax error in a tracked file of each kind, in any directory", () => {
  const root = tree({
    "scripts/ok.mjs": HEADER + "export const a = 1;\n",
    "scripts/broken.mjs": HEADER + "export const = ;\n",
    "scripts/broken.py": "def (:\n",
    "scripts/broken.sh": "if then\n",
    "docs/spikes/gm-x/broken.py": "def (:\n",
  });
  const { checked, problems } = lintProblems(root);
  assert.equal(checked, 5);
  assert.deepEqual(problems.map((line) => line.split(":")[0]).sort(), ["docs/spikes/gm-x/broken.py", "scripts/broken.mjs", "scripts/broken.py", "scripts/broken.sh"]);
});

test("the required list fails a deleted audit or ADR and an unlisted ADR until it is synced", () => {
  const files = {
    "scripts/required-files.txt": "LICENSE\n",
    LICENSE: "x\n",
    "docs/adr/0001-a.md": "a\n",
    "docs/adr/0002-b.md": "b\n",
    "docs/audits/review-2026-11-09.md": "r\n",
    "docs/audits/other-2026-11-10.md": "o\n",
    "taxonomy/events/v1/fixtures/event-fit-shown.json": "{}\n",
    "scripts/tool.mjs": HEADER,
    "docs/spikes/gm-x/report.md": "x\n",
  };
  const git = (root, ...args) => spawnSync("git", args, { cwd: root });
  const root = tree(files);
  assert.match(requiredListProblems(root).join("\n"), /not in scripts\/required-files\.txt: docs\/adr\/0002-b\.md/);
  const synced = syncedRequiredList(root);
  assert.ok(!synced.some((path) => path.startsWith("docs/spikes/")));
  writeFileSync(join(root, "scripts/required-files.txt"), `${synced.join("\n")}\n`);
  git(root, "add", "-A");
  assert.deepEqual(requiredListProblems(root), []);

  rmSync(join(root, "docs/audits/other-2026-11-10.md"));
  assert.match(requiredListProblems(root).join("\n"), /required file is missing: docs\/audits\/other-2026-11-10\.md/);
  writeFileSync(join(root, "docs/audits/other-2026-11-10.md"), "o\n");
  rmSync(join(root, "docs/adr/0002-b.md"));
  assert.match(requiredListProblems(root).join("\n"), /required file is missing: docs\/adr\/0002-b\.md/);
  writeFileSync(join(root, "docs/adr/0002-b.md"), "b\n");
  writeFileSync(join(root, "docs/adr/0003-c.md"), "c\n");
  git(root, "add", "-A");
  assert.match(requiredListProblems(root).join("\n"), /not in scripts\/required-files\.txt: docs\/adr\/0003-c\.md/);
});
