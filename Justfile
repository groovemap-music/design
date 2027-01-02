# SPDX-License-Identifier: MIT

set shell := ["bash", "-euo", "pipefail", "-c"]
tool := "mise exec --"

default:
    @just --list

# Install the exact repository toolchain.
setup:
    just hygiene --fetch
    mise install

# Run the complete credential-free local and CI boundary. The cheap validators run before test so a wrong count names itself first.
check: lint policy-check links test catalog taxonomy identity events identifiers company-roles brand license-check audit secret-scan build install-check && (hygiene "--base" "origin/main")

# Statically validate every tracked source file (the list comes from git ls-files, see scripts/source-files.mjs).
lint:
    {{tool}} node scripts/lint.mjs

# Rewrite scripts/required-files.txt from git ls-files and the pattern groups; commit the diff as a reviewed change.
sync-required-files:
    {{tool}} node scripts/sync-required-files.mjs

test:
    {{tool}} node --test scripts/*.test.mjs
    python3 -I -B scripts/verify_automation_pin_test.py

coverage:
    mkdir -p coverage
    {{tool}} node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination=coverage/lcov.info scripts/*.test.mjs

# Validate public repository policy and this repository's automation-provider contract.
policy-check:
    {{tool}} node scripts/check-governance.mjs
    {{tool}} node scripts/check-recipes.mjs
    {{tool}} node scripts/validate.mjs --policy

# Verify local Markdown references, and that the READMEs index every ADR, spike, and top-level directory.
links:
    {{tool}} node scripts/validate.mjs --links
    {{tool}} node scripts/validate.mjs --index

# Validate the public repository catalog and its closed schema, and prove each vocabulary consumer's pins against history.
catalog:
    {{tool}} node scripts/validate.mjs --catalog
    {{tool}} node scripts/vocabulary-consumers.mjs --check

# Rewrite every copy generated from a vocabulary (enumerations, digests, contract manifests, promotion records, lists).
vocab-sync:
    {{tool}} node scripts/vocab-sync.mjs

# Re-read what each vocabulary consumer pins from local checkouts (fetch them first) and regenerate the READMEs' tables.
# just vocab-consumers --checkouts <directory holding each consumer's checkout> [--ref origin/main]
vocab-consumers *flags:
    {{tool}} node scripts/vocabulary-consumers.mjs --refresh {{flags}}
    just vocab-sync

# Validate the canonical media taxonomy, its schemas, and the conformance fixtures.
taxonomy:
    {{tool}} node scripts/validate.mjs --taxonomy
    {{tool}} node scripts/lookup-status.mjs

# Serve the mb-tag-genre review page on localhost (no network calls; Ctrl-C stops it), or open it as a file.
tag-review:
    @echo "Review page: http://127.0.0.1:8765/index.html  (Ctrl-C to stop; the page also works from file://)"
    {{tool}} python3 -I -m http.server 8765 --bind 127.0.0.1 --directory taxonomy/mb-tag-genre/review

# Rebuild the review page's data from the lookup (run after a merge).
tag-review-build:
    {{tool}} node scripts/mb-tag-review.mjs build

# Offline drift check of the lookup against a newer vocabulary and/or tree; exits 1 on broken paths.
# just tag-drift --new-vocab new-vocab.json --new-tree new-tree.json --out drift.json --out-review review-work.json
tag-drift *flags:
    {{tool}} node scripts/mb-tag-drift.mjs --lookup taxonomy/mb-tag-genre/v1/mb-tag-genre.json --tree taxonomy/mb-tag-genre/v1/discogs-genre-tree.json {{flags}}

# Apply a review export to the lookup: just tag-review-merge ~/Downloads/mb-tag-genre-review-....json
tag-review-merge export *flags:
    {{tool}} node scripts/mb-tag-review.mjs merge --export {{export}} {{flags}}

# Validate the native identity vocabulary and its schema.
identity:
    {{tool}} node scripts/validate.mjs --identity

# Validate the first-party event vocabulary, both envelope schemas, and the conformance fixtures.
events:
    {{tool}} node scripts/validate.mjs --events

# Validate the catalog identifier vocabulary, both schemas, and the conformance fixtures.
identifiers:
    {{tool}} node scripts/validate.mjs --identifiers

# Validate the company-role vocabulary, both schemas, and the conformance fixtures.
company-roles:
    {{tool}} node scripts/validate.mjs --company-roles

# Verify that tracked brand assets match their canonical sources.
brand:
    {{tool}} node brand/render.mjs --check
    {{tool}} node scripts/validate.mjs --assets
    {{tool}} node scripts/brand-consumers.mjs --check

# Regenerate brand assets after changing canonical sources.
brand-render:
    {{tool}} node brand/render.mjs

# Re-read each brand consumer's pin from local checkouts (fetch them first) and regenerate the guide's table.
# just brand-consumers --checkouts <directory holding each consumer's checkout> [--ref origin/main]
brand-consumers *flags:
    {{tool}} node scripts/brand-consumers.mjs --refresh {{flags}}

license-check:
    {{tool}} node scripts/validate.mjs --license

# The repository root's tools have zero third-party dependencies; fail if that changes without an audit policy.
# Also fail on a manifest, lockfile or Dockerfile anywhere in the tracked tree, and on code under docs/spikes/.
audit:
    {{tool}} node scripts/validate.mjs --dependencies

secret-scan:
    @{{tool}} scripts/check-secrets.sh

# Build the deterministic, locally consumable design artifact.
build:
    {{tool}} node scripts/build.mjs

# Verify the built artifact exactly matches its canonical inputs.
install-check: build
    {{tool}} node scripts/build.mjs --check

# Run the complete review gate, then emit the exact immutable handoff for infra.
publication-readiness:
    just check
    {{tool}} node scripts/publication-readiness.mjs

# CI's required publication-hygiene step, at the revision this repository pins reusable-ci.yml to.
hygiene *args:
    #!/usr/bin/env bash
    set -euo pipefail
    set -- {{args}}
    pin="$(find .github/workflows -maxdepth 1 -type f \( -iname '*.yml' -o -iname '*.yaml' \) -exec cat {} + | sed -nE 's#^[[:space:]]*(-[[:space:]]+)?uses:[[:space:]]*groovemap-music/automation/\.github/workflows/reusable-ci\.yml@([^[:space:]]+).*#\2#p' | sort -u)"
    if [[ ! "$pin" =~ ^[0-9a-f]{40}$ ]]; then
      echo "ERROR .github/workflows/*.yml and *.yaml must pin reusable-ci.yml to exactly one full commit SHA" >&2
      exit 2
    fi
    cache="$(git rev-parse --git-common-dir)/publication-hygiene"
    script="$cache/$pin.py"
    if [[ "${1:-}" == --fetch ]]; then
      verified="$(python3 -I -B scripts/verify_automation_pin.py)"
      if [[ "$verified" != "$pin" ]]; then
        echo "ERROR verified automation pin ($verified) differs from the pin this recipe would fetch ($pin)" >&2
        exit 2
      fi
      if [[ ! -s "$script" ]]; then
        mkdir -p "$cache"
        work="$(mktemp -d "$cache/fetch.XXXXXX")"
        trap 'rm -rf "$work"' EXIT
        git init --quiet --bare "$work/source"
        git --git-dir="$work/source" fetch --quiet --depth=1 --no-tags https://github.com/groovemap-music/automation.git "$pin"
        git --git-dir="$work/source" show "$pin:scripts/publication-hygiene.py" > "$work/script.py"
        mv "$work/script.py" "$script"
      fi
      exit 0
    fi
    if [[ ! -s "$script" ]]; then
      echo "ERROR publication hygiene for $pin is not fetched; run: just hygiene --fetch" >&2
      exit 2
    fi
    exec python3 -I -B "$script" "$@"
