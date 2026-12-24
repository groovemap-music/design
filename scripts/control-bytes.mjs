// SPDX-License-Identifier: MIT

// Tracked text files must not hold a raw NUL or any other C0 control byte except tab, LF and CR.
// A raw NUL makes git, rg and diff treat the file as binary, and it hides the value from a reviewer:
// write it as an escape (for example "\u0000") so the source shows what the program holds.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname, resolve } from "node:path";

// Brand assets this repository tracks as binary. Git would also call them binary by sniffing, but it
// calls a text file with a stray NUL binary too, so the check names binary types instead of trusting that.
const BINARY_EXTENSIONS = new Set([".png", ".ico", ".ttf"]);

const ALLOWED = new Set([0x09, 0x0a, 0x0d]);

const describe = (byte) => (byte === 0x7f ? "0x7f" : `0x${byte.toString(16).padStart(2, "0")}`);

// Every offending byte as { offset, line, column, byte }, 1-based line and column.
export function findControlBytes(buffer) {
  const found = [];
  let line = 1;
  let column = 1;
  for (let offset = 0; offset < buffer.length; offset += 1) {
    const byte = buffer[offset];
    if (byte < 0x20 && !ALLOWED.has(byte)) found.push({ offset, line, column, byte: describe(byte) });
    if (byte === 0x0a) {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return found;
}

// Tracked paths that are text: not a known binary type and not marked binary by .gitattributes.
// git's own content sniffing is deliberately not used, because it calls a file with a stray NUL binary.
export function trackedTextPaths(root) {
  const git = (args, input) => {
    const result = spawnSync("git", args, { cwd: root, encoding: "utf8", input, maxBuffer: 64 * 1024 * 1024 });
    if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`);
    return result.stdout;
  };
  const paths = git(["ls-files", "-z"]).split("\0").filter(Boolean);
  const attrs = git(["check-attr", "-z", "--stdin", "text", "diff"], paths.join("\0")).split("\0");
  const binary = new Set();
  for (let index = 0; index + 2 < attrs.length; index += 3) {
    if (attrs[index + 2] === "unset") binary.add(attrs[index]);
  }
  return paths.filter((path) => !binary.has(path) && !BINARY_EXTENSIONS.has(extname(path).toLowerCase()));
}

export function validateControlBytes(root, paths = trackedTextPaths(root)) {
  const errors = [];
  for (const path of paths) {
    const hits = findControlBytes(readFileSync(resolve(root, path)));
    if (hits.length === 0) continue;
    const shown = hits.slice(0, 3).map((hit) => `${hit.byte} at line ${hit.line}, column ${hit.column} (offset ${hit.offset})`);
    errors.push(`${path} holds a raw control byte: ${shown.join("; ")}${hits.length > 3 ? `; and ${hits.length - 3} more` : ""}. Write it as an escape such as \\u0000.`);
  }
  return errors;
}
