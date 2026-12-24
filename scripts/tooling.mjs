// SPDX-License-Identifier: MIT

import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function sha256(contents) {
  return createHash("sha256").update(contents).digest("hex");
}

// A gate failure: the repository, or an input the operator named, is wrong. It is reported as one
// `error: <message>` line without a stack. Anything else that is thrown is a bug in the tooling and
// keeps its stack trace.
export class GateError extends Error {
  constructor(message) {
    super(message);
    this.name = "GateError";
  }
}

// Run a script's entry point. A GateError prints `error: <message>` to stderr and yields exit code 1;
// any other exception propagates with its stack. Returns the entry point's own exit code when it has one.
export function runGate(entry) {
  const report = (error) => {
    if (!(error instanceof GateError)) throw error;
    console.error(`error: ${error.message}`);
    process.exitCode = 1;
    return 1;
  };
  try {
    const result = entry();
    return result !== null && typeof result?.then === "function" ? result.catch(report) : result;
  } catch (error) {
    return report(error);
  }
}

// For scripts whose body runs at the top level: report an uncaught GateError as one `error:` line
// with exit code 1, and print any other uncaught exception's stack, also with exit code 1.
export function reportGateErrors() {
  process.on("uncaughtException", (error) => {
    console.error(error instanceof GateError ? `error: ${error.message}` : error.stack ?? String(error));
    process.exit(1);
  });
}
