// SPDX-License-Identifier: MIT

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { REQUIRED_LIST, syncedRequiredList } from "./source-files.mjs";
import { runGate } from "./tooling.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function run() {
  const list = syncedRequiredList(ROOT);
  writeFileSync(resolve(ROOT, REQUIRED_LIST), `${list.join("\n")}\n`);
  console.log(`Wrote ${list.length} required paths to ${REQUIRED_LIST}; review the diff.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) runGate(run);
