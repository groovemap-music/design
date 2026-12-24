// SPDX-License-Identifier: MIT

// Online check, deliberately outside `just check`: the CI automation pin must be exactly the
// commit its `# vX.Y.Z` comment names in groovemap-music/automation. The comparison is pure
// and tested with fixtures; only main() touches the network, and only through `git ls-remote`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateAutomationPin } from "./validation-policy.mjs";

const REMOTE = "https://github.com/groovemap-music/automation.git";

export function parseAutomationPin(workflow) {
  const line = workflow.split("\n").find((candidate) => /^\s*(?:-\s+)?uses:\s+groovemap-music\/automation\//.test(candidate));
  if (!line) return { error: "CI has no groovemap-music/automation reference" };
  const error = validateAutomationPin(line);
  if (error) return { error };
  const [, sha, tag] = /@([a-f0-9]{40})\s+#\s*(\S+)/.exec(line);
  return { sha, tag };
}

// `git ls-remote --tags` output -> the commit a tag points to. An annotated tag lists its tag
// object at refs/tags/<tag> and the commit it peels to at refs/tags/<tag>^{}; the peeled line wins.
export function tagCommit(lsRemote, tag) {
  let direct = null;
  let peeled = null;
  for (const line of lsRemote.split("\n")) {
    const [sha, ref] = line.trim().split(/\s+/);
    if (ref === `refs/tags/${tag}^{}`) peeled = sha;
    else if (ref === `refs/tags/${tag}`) direct = sha;
  }
  return peeled ?? direct;
}

// Returns null when the pin matches its tag, otherwise a message.
export function comparePin({ sha, tag }, lsRemote) {
  const commit = tagCommit(lsRemote, tag);
  if (!commit) return `automation tag ${tag} does not exist`;
  return commit === sha ? null : `automation pin ${sha} is not the commit ${tag} points to (${commit})`;
}

function main() {
  const root = resolve(fileURLToPath(import.meta.url), "../..");
  const pin = parseAutomationPin(readFileSync(resolve(root, ".github/workflows/ci.yml"), "utf8"));
  if (pin.error) throw new Error(pin.error);
  const listing = execFileSync("git", ["ls-remote", "--tags", REMOTE, `refs/tags/${pin.tag}`, `refs/tags/${pin.tag}^{}`], {
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  const error = comparePin(pin, listing);
  if (error) throw new Error(error);
  console.log(`Verified automation pin ${pin.sha} is the commit ${pin.tag} points to.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
