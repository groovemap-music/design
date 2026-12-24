# GrooveMap design

This repository is the source of truth for GrooveMap's public design contracts: the brand, the shared vocabularies that services vendor, the architecture decisions, and the repository catalog. It is for contributors who change those contracts and for maintainers of other GrooveMap repositories who consume them.

## Quick start

You need [`mise`](https://mise.jdx.dev/) to install the pinned toolchain (Node.js, Python, `just`, the JSON Schema validator, the secret scanners, and the resvg rasterizer), at the versions in `.mise.toml` and the checksums in `mise.lock`. resvg publishes builds for Linux x86-64 and macOS only, so `just check` runs there. Python 3 is required, not optional: the tests that replay the tag-lookup and genre-tree generators byte for byte, and `just tag-review`, run `python3`. A missing `python3` fails those tests rather than skipping them, so run through `mise exec --`. Nothing else is required, and no credentials or network services are used.

```sh
mise install              # install the pinned tools, including just
mise exec -- just check   # run the complete validation gate (the same command CI runs)
mise exec -- just --list  # list every recipe
```

`just` is installed by `mise`, so it is not on your `PATH` until mise provides it. If mise asks you to trust the repository's `.mise.toml`, run `mise trust` once. In a shell where [mise is activated](https://mise.jdx.dev/getting-started.html), you can drop the `mise exec --` prefix and run `just check` directly. The rest of this repository's documentation writes recipes that way.

To use the brand in a site or application, follow [Use the brand](brand/README.md#use-the-brand). To change the brand, edit the sources in `brand/`, run `just brand-render`, and commit the regenerated assets with the change. See the [brand guide](brand/README.md).

## What lives here

| Path | What it owns |
| --- | --- |
| [`brand/`](brand/README.md) | Editable design tokens, SVG templates, the vendored font, and the generated brand assets. Applications and documentation consume the generated assets rather than keeping their own copies. |
| [`catalog/`](catalog/README.md) | [`repositories.json`](catalog/repositories.json), the public map of all 22 organization repositories: 20 public repositories plus the private `infra` and `planning-archive` boundaries. Its deliberately narrow schema excludes provider identifiers, access policy, secret distribution, source-extraction paths, and other operational configuration. |
| [`docs/`](docs/README.md) | Public architecture decisions (ADRs), program rollout plans, design spikes, provider research, audits, and verification reports. |
| [`taxonomy/media/`](taxonomy/media/README.md) | The canonical media vocabulary, its schemas, and the conformance fixtures that every service vendors under [ADR 0007](docs/adr/0007-canonical-media-taxonomy.md). |
| [`taxonomy/identity/`](taxonomy/identity/README.md) | The native identity vocabulary under [ADR 0009](docs/adr/0009-native-identity-and-provider-aliases.md). |
| [`taxonomy/events/`](taxonomy/events/README.md) | The first-party event vocabulary, its two envelope schemas, and their conformance fixtures under [ADR 0010](docs/adr/0010-first-party-events-consent-and-deletion.md). |
| [`taxonomy/identifiers/`](taxonomy/identifiers/README.md) and [`taxonomy/company-roles/`](taxonomy/company-roles/README.md) | The catalog identifier types and the company-role categories, their block schemas, and their conformance fixtures under [ADR 0011](docs/adr/0011-catalog-identifiers-and-manufacturing-credits.md). |
| [`taxonomy/mb-tag-genre/`](taxonomy/mb-tag-genre/README.md) | The reviewed MusicBrainz tag to Discogs genre and style lookup under [ADR 0020](docs/adr/0020-mb-tag-genre-lookup.md): the frozen Discogs genre tree, the tag vocabulary, their schemas, recorded captures, the review queue, and the offline review page. It is the largest directory in the checkout. `just taxonomy` validates it, and `just tag-drift`, `just tag-review`, `just tag-review-build`, and `just tag-review-merge` operate on it. |
| [`verification/`](docs/README.md#verification-reports) | The machine-readable records behind the audits in `docs/audits/`: the organization-wide matrix, repository additions, portfolio effectiveness, the Repowise defect-risk refresh, the shared-delivery rollout, and the targeted defect audit with its protocol. `just policy-check` validates them against the catalog. |
| [`fixtures/`](fixtures/catalog-valid.json) | `catalog-valid.json`, the synthetic catalog instance that exercises the catalog schema's contract. `just catalog` validates it alongside the canonical catalog. |
| [`scripts/`](scripts/validate.mjs) | The validators and generators behind the recipes (`validate.mjs`, `build.mjs`, `mb-tag-*.mjs`, `brand-*.mjs`), their `node --test` suites that `just test` runs, `check-secrets.sh` for `just secret-scan`, and the Python audit and generator scripts that tests and the frozen audit replay. |

Organization-level ownership is deliberately split: `.github` owns the public profile and
community-health files, `automation` owns reusable workflows, this repository owns public
design contracts, `infra` applies private operational policy, and `planning-archive`
preserves historical planning rather than acting as an active decision source.

## Licensing and identity

Repository software, documentation, and design source are available under the [MIT License](LICENSE). Each contributor retains copyright in their contribution unless they separately agree otherwise.

The MIT License is a copyright license. It does not grant permission to imply that another product, service, organization, or event is an official GrooveMap offering or is sponsored or endorsed by GrooveMap. See [TRADEMARKS.md](TRADEMARKS.md) for permitted referential and community use of GrooveMap names and logos, and [NOTICE](NOTICE) for the concise rights boundary.

## Contributing

Public contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes. Brand-source changes must include the corresponding deterministic generated assets and pass `just check`.

The [brand guide](brand/README.md) documents the source layout, asset reproduction, and font-provenance requirements.

## Validation and automation

Install the pinned tools with `mise install` (CI runs the same step as `just setup`), then run the credential-free `just check` gate. It verifies local links, the public catalog and the media, identity, event, identifier, and company-role vocabularies through a pinned standards-compliant JSON Schema 2020-12 implementation, those vocabularies' reviewed digests in `taxonomy/vocabularies.sha256` and their per-key golden tables, each vocabulary's contract manifest (`v1/contract.sha256`: the vocabulary, its schemas, and every fixture) against its latest line in [`CHANGELOG.md`](CHANGELOG.md), the immutable CI caller, license metadata, public-content safety, full-history secret scans, deterministic rendering, the reviewed 19-asset checksum set (SVG outputs and their PNG and ICO copies, rendered by a pinned resvg), and a deterministic package containing the assets and applicable notices.

Pull requests and pushes to `main` use the reusable GrooveMap CI workflow pinned to an immutable automation commit, written `@<full 40-character sha> # vX.Y.Z` after one of the automation repository's annotated release tags (currently `v0.1.0`). The validator accepts any such pin and refuses short shas, branches, and pins without a version comment, so no code edit accompanies a bump. Because that check is only a format check, the separate `Automation pin` workflow runs `scripts/verify-automation-pin.mjs` when the pin changes: an anonymous `git ls-remote --tags` fails unless the pinned sha is exactly the commit (peeled from the annotated tag) that the version comment names. It is outside `just check`, which stays offline. Dependabot's weekly `github-actions` update moves that pin and its comment together and opens an ordinary pull request, so dependency updates execute the same required job and complete validation graph as contributor pull requests; there is no actor-specific reduced path.

The catalog schema is available at [`catalog/repositories.schema.json`](catalog/repositories.schema.json). Its contract is exercised with synthetic data in [`fixtures/catalog-valid.json`](fixtures/catalog-valid.json) and against the canonical catalog. Private operational metadata remains outside this repository.

Repository-specific recipes keep design capabilities visible instead of hiding them behind generic automation names:

| Recipe | Purpose |
| --- | --- |
| `policy-check` | Validate public governance, the local recipe-provider contract, immutable CI, and exposure boundaries. |
| `links` | Verify repository-local Markdown references without contacting remote services. |
| `catalog` | Validate the canonical public repository catalog and its closed schema. |
| `taxonomy` | Validate the canonical media vocabulary, schemas, mapper, and conformance fixtures. |
| `tag-drift` | Compare the mb-tag-genre lookup with a newer vocabulary or tree, offline; exits 1 on broken paths and writes review work. |
| `tag-review` | Serve the mb-tag-genre review page on localhost, offline; the page also opens from `file://`. |
| `tag-review-build` | Rebuild the review page's data from the lookup after a merge. |
| `tag-review-merge` | Apply a review export to the lookup, refusing a stale or unknown export. |
| `identity` | Validate the native identity vocabulary and its schema. |
| `events` | Validate the first-party event vocabulary, both envelope schemas, and the conformance fixtures. |
| `identifiers` | Validate the catalog identifier vocabulary, both schemas, and the conformance fixtures. |
| `company-roles` | Validate the company-role vocabulary, both schemas, and the conformance fixtures. |
| `brand` | Prove generated assets match canonical sources and the reviewed checksum manifest, and that the brand guide's consumer table matches the recorded consumer pins. |
| `brand-consumers` | Re-read each brand consumer's pinned Design commit and asset digests from local checkouts, then regenerate the brand guide's consumer table. |
| `brand-render` | Regenerate brand assets explicitly after canonical source changes. |
| `publication-readiness` | Repeat the full gate and emit an immutable, non-publishing handoff for separately approved infrastructure work. |

The generic `lint`, `test`, `coverage`, `audit`, `license-check`, `secret-scan`, `build`, and `install-check` recipes implement the shared automation capabilities. `brand-render` remains an explicit source-generation command. `brand-consumers` reads consumer checkouts that you fetched yourself and never fetches, pushes, or writes to them, and `publication-readiness` never publishes, tags, changes visibility, or modifies organization settings.

## Publication handoff

The current 20-public/2-private visibility state is established. From a clean review commit,
`just publication-readiness` repeats the complete gate and emits the exact Design commit,
catalog digest, and taxonomy digest that infrastructure can pin for a future reviewed
promotion. It does not publish or change visibility. See [PUBLICATION.md](PUBLICATION.md) for
the handoff contract.
