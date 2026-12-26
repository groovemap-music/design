#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Verify the automation pin is the commit its '# vX.Y.Z' comment names.

Usage: verify_automation_pin.py [extra-workflow-file...]   (networked: runs git ls-remote)

The workflows checked are discovered from .github/workflows: every regular file whose
suffix is .yml or .yaml (compared case-insensitively). Extra paths add to that set; they
never replace it, so no caller can leave a workflow out.

The tag is looked up in groovemap-music/automation's own tag refs, never by SHA,
because GitHub resolves fork-network commits through the parent repository.
"""
import os
import re
import subprocess
import sys
from pathlib import Path

WORKFLOW_DIR = Path(__file__).resolve().parent.parent / ".github" / "workflows"
WORKFLOW_SUFFIXES = (".yml", ".yaml")

REPO_URL = "https://github.com/groovemap-music/automation.git"
USES = re.compile(
    r"^[ \t]*(?:-[ \t]+)?uses:[ \t]*groovemap-music/automation/\.github/workflows/reusable-ci\.yml@([^ \t]+)(?:[ \t]+#[ \t]*([^ \t]+))?[ \t]*$"
)
SHA = re.compile(r"^[0-9a-f]{40}$")
TAG = re.compile(r"^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$")


class PinError(Exception):
    pass


def reject_unsafe(text):
    # YAML escapes (\u002f, \x2f, escaped keys) and bare CR let GitHub read a different
    # reference than the one matched below, so refuse them outright.
    if "\\" in text:
        raise PinError("workflow files must not contain a backslash (YAML escapes can disguise a reference)")
    if re.search(r"\r(?!\n)", text):
        raise PinError("workflow files must not contain a bare carriage return")


def workflow_files(directory=WORKFLOW_DIR):
    """Every workflow file GitHub loads from the directory, sorted by name."""
    if not directory.is_dir():
        raise PinError(f"workflow directory {directory} does not exist")
    found = []
    for entry in sorted(os.scandir(directory), key=lambda e: e.name):
        if not entry.name.lower().endswith(WORKFLOW_SUFFIXES):
            continue
        # A symlink or directory named like a workflow is not a file we can vouch for.
        if not entry.is_file(follow_symlinks=False):
            raise PinError(f"workflow {entry.name} must be a regular file, not a symlink or directory")
        found.append(Path(entry.path))
    return found


def read_workflow(path):
    # newline="" keeps CRLF and bare CR exactly as written; universal newlines would turn a
    # bare CR into a line break and hide it from reject_unsafe.
    try:
        with open(path, encoding="utf-8", newline="") as handle:
            text = handle.read()
    except (OSError, UnicodeDecodeError) as error:
        raise PinError(f"cannot read workflow {path}: {error}") from error
    try:
        reject_unsafe(text)
    except PinError as error:
        raise PinError(f"{path}: {error}") from error
    return text


def load_workflows(extra_paths=(), directory=WORKFLOW_DIR):
    """Text of every discovered workflow plus any extra paths, each file read once."""
    paths = {}
    for path in [*workflow_files(directory), *(Path(p) for p in extra_paths)]:
        paths.setdefault(path.resolve(), path)
    if not paths:
        raise PinError("no workflow files found")
    return "\n".join(read_workflow(paths[key]) for key in sorted(paths))


def parse_pins(text):
    """Return the unique (sha, tag) pins found in workflow text."""
    reject_unsafe(text)
    pins = set()
    for line in text.split("\n"):
        line = line.removesuffix("\r")
        m = USES.match(line)
        if m:
            pins.add((m.group(1), m.group(2)))
        elif "groovemap-music/automation" in line.lower():  # fail closed on any other mention
            raise PinError(f"unparseable automation reference: {line.strip()!r}")
    if len(pins) != 1:
        raise PinError(f"expected exactly one automation reusable-ci pin, found {len(pins)}")
    sha, tag = next(iter(pins))
    if not SHA.match(sha):
        raise PinError(f"pin {sha!r} is not a full 40-character lowercase commit SHA")
    if not tag or not TAG.match(tag):
        raise PinError(f"pin comment must be '# vX.Y.Z', got {tag!r}")
    return sha, tag


def tag_commit(ls_remote_output, tag):
    """Commit the tag peels to: the ^{} line if annotated, else the direct line."""
    direct = peeled = None
    for line in ls_remote_output.splitlines():
        parts = line.split()
        if len(parts) != 2:
            continue
        sha, ref = parts
        if ref == f"refs/tags/{tag}":
            direct = sha
        elif ref == f"refs/tags/{tag}^{{}}":
            peeled = sha
    return peeled or direct


def verify(sha, tag, ls_remote_output):
    commit = tag_commit(ls_remote_output, tag)
    if commit is None:
        raise PinError(f"tag {tag} does not exist in groovemap-music/automation")
    if commit != sha:
        raise PinError(
            f"pinned SHA {sha} is not the commit tag {tag} peels to in groovemap-music/automation ({commit})"
        )


def ls_remote(tag):
    result = subprocess.run(
        ["git", "ls-remote", "--tags", REPO_URL, f"refs/tags/{tag}", f"refs/tags/{tag}^{{}}"],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        raise PinError(f"git ls-remote failed: {result.stderr.strip()}")
    return result.stdout


def main(paths):
    try:
        sha, tag = parse_pins(load_workflows(paths))
        verify(sha, tag, ls_remote(tag))
    except PinError as error:
        print(f"ERROR automation pin: {error}", file=sys.stderr)
        return 1
    print(f"automation pin {sha} verified as {tag}", file=sys.stderr)
    print(sha)  # stdout carries only the verified SHA, for the caller to compare
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
