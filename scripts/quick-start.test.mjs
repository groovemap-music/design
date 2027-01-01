// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readme = readFileSync(resolve(root, "README.md"), "utf8");

// The README addresses a reader who has only `mise` installed. Run the quick start
// from a scratch clone whose PATH holds mise and system tools, and nothing else.
function quickStartCommands() {
  const section = readme.split(/^## Quick start$/m)[1]?.split(/^## /m)[0] ?? "";
  const block = section.match(/```sh\n([\s\S]*?)```/)?.[1] ?? "";
  return block
    .split("\n")
    .map((line) => line.replace(/\s+#.*$/, "").trim())
    .filter(Boolean);
}

function resolveTool(name) {
  return execFileSync("sh", ["-c", `command -v ${name}`], { encoding: "utf8" }).trim();
}

// Network-free and non-recursive equivalent of a quick-start command: the same
// command resolution happens, but nothing installs and `check` is not run in full.
function dryRun(command) {
  if (command === "mise install") return "mise install --dry-run";
  const recipe = command.match(/^(mise exec -- just) ([a-z][a-z0-9-]*)$/);
  if (recipe) return `${recipe[1]} --show ${recipe[2]}`;
  return command;
}

test("quick start names the commands the reader needs and no bare just", () => {
  const commands = quickStartCommands();
  assert.deepEqual(commands.slice(0, 3), ["mise install", "mise exec -- just setup", "mise exec -- just check"]);
  const setup = execFileSync("mise", ["exec", "--", "just", "--show", "setup"], { cwd: root, encoding: "utf8" });
  assert.match(setup, /hygiene --fetch/, "the setup step must fetch the publication-hygiene script that check needs");
  assert.match(readme, /`just setup` needs the network once/);
  for (const command of commands) {
    assert.ok(!/^just\b/.test(command), `quick start line needs mise exec: ${command}`);
  }
  assert.match(readme, /activated[\s\S]{0,120}drop the `mise exec --` prefix/i);
});

test("quick start runs from a clean clone with only mise on PATH", () => {
  const scratch = mkdtempSync(join(tmpdir(), "quick-start-"));
  try {
    const bin = join(scratch, "bin");
    const clone = join(scratch, "clone");
    mkdirSync(bin);
    symlinkSync(resolveTool("mise"), join(bin, "mise"));
    execFileSync("git", ["clone", "--quiet", "--no-hardlinks", root, clone]);
    const env = {
      HOME: process.env.HOME,
      PATH: [bin, "/usr/bin", "/bin"].join(delimiter),
      MISE_TRUSTED_CONFIG_PATHS: clone,
    };
    const probe = spawnSync("sh", ["-c", "command -v just"], { cwd: clone, env, encoding: "utf8" });
    assert.notEqual(probe.status, 0, "scratch PATH must not provide just");
    for (const command of quickStartCommands()) {
      const result = spawnSync("sh", ["-c", dryRun(command)], { cwd: clone, env, encoding: "utf8" });
      assert.equal(result.status, 0, `${command} failed (rc ${result.status}): ${result.stderr}`);
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
