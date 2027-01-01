# Canonical media taxonomy

[`v1/media-taxonomy.json`](v1/media-taxonomy.json) is the provider-neutral media vocabulary that [ADR 0007](../../docs/adr/0007-canonical-media-taxonomy.md) makes authoritative for every GrooveMap service. It names the closed family set, every canonical medium, the closed value sets for medium attributes and release facts, and the mapping of every known Discogs format name and description and every known MusicBrainz medium format, status, packaging, and release-group type onto that vocabulary.

Two schemas accompany it:

- [`v1/media-taxonomy.schema.json`](v1/media-taxonomy.schema.json) validates the vocabulary document itself.
- [`v1/media-block.schema.json`](v1/media-block.schema.json) validates the canonical `media` block that producers attach to every releases event and that every release-shaped store carries.

[`v1/fixtures/`](v1/fixtures/discogs-7-inch-45-single.json) holds the conformance suite: each file holds a provider, a raw input in the shape the producer sees, and the exact expected block. `just taxonomy` validates both schemas, checks the vocabulary's internal consistency, and proves every fixture against the reference mapper in [`scripts/media-mapper.mjs`](../../scripts/media-mapper.mjs). Every vendored mapper must reproduce these outputs byte for byte after canonical JSON serialisation (sorted object keys, no insignificant whitespace). That means every fixture [`v1/contract.sha256`](v1/contract.sha256) lists, not the set a consumer vendored when it last pinned.

## Identifiers

- Family ids are lowercase snake case: `vinyl`, `shellac`, `grooved_other`, `tape`, `optical`, `digital`, `video`, `other`.
- Medium ids are prefixed by their family: `vinyl_12`, `optical_cd`, `digital_file`. Every family has a `<family>_unspecified` medium for entries whose family is known but whose medium is not.
- Value ids for channels, codecs, variants, appearances, release kinds, traits, editions, packagings, containers, and flags are listed under `values` and are the only values a block may carry.

## Mapping rules

- A Discogs format name maps to a medium, to a family (resolved to a medium by a size descriptor, otherwise `<family>_unspecified`), to a container (`Box Set`), or to a flag (`All Media`). A Discogs description maps to exactly one target: a medium attribute (`size_inches`, `speed_rpm`, `channels`, `codec`, `variant`, `appearance`), a release fact (`release_kind`, `trait`, `edition`, `packaging`, `container`, `flag`), or `ignore` for descriptors that are known but carry no modelled meaning.
- A MusicBrainz medium format maps to a medium or a family the same way; `status` maps to an edition, `packaging` to a packaging, the release-group primary type to the release kind, and secondary types to traits.
- The first value wins for scalar release facts; list facts are sorted and de-duplicated; `items` keep source order; every raw value the vocabulary does not know is recorded under `unmapped` and never dropped.
- A format or medium entry must be a plain object; a `null`, an array, a string, or a number in that position is skipped entirely and never recorded under `unmapped` — it never named a format or medium in the first place.
- Every vocabulary lookup (formats, descriptions, status, packaging, primary/secondary types, and a family's size-resolution map) is an own-property lookup, never a bare bracket access. An upstream name that happens to match an inherited `Object.prototype` member — `constructor`, `toString`, `hasOwnProperty`, `__proto__` — must still land in `unmapped` rather than silently resolving to that inherited value.
- Every sorted list (`unmapped.formats`, `unmapped.descriptions`, `families`, `traits`, `edition`, `flags`, an item's `variants` and `appearance`) is ordered by Unicode code point, not by UTF-16 code unit — a distinction that only surfaces for astral characters (outside the Basic Multilingual Plane).
- Medium defaults (for example 78 RPM for shellac, 12 inches for a 12" medium) fill attributes that the source did not state.

## Vendoring rule

The vocabulary is vendored verbatim, byte for byte, into `discogs-ingestion`, `musicbrainz-ingestion`, and `python-libraries`. A vendored copy sits beside a source record naming the design commit and the SHA-256 of this file, and each repository's check gate fails when the copy's digest differs from that record. Compute the digest from the exact bytes of the file:

```console
shasum -a 256 taxonomy/media/v1/media-taxonomy.json
```

`just publication-readiness` prints the same digest as `media_taxonomy_sha256` next to the catalog digest, so consumers can pin a reviewed commit and its vocabulary together.

## Contract manifest

The vocabulary digest alone does not cover what consumers vendor: they also vendor its two schemas and replay every fixture in `v1/fixtures/`. [`v1/contract.sha256`](v1/contract.sha256) lists the SHA-256 of every file in `v1/`, and its own SHA-256 is the contract digest, which `just publication-readiness` prints as `media_contract_sha256`. A consumer pins the contract digest in its source record next to the vocabulary digest and checks its vendored copies against the manifest; `shasum -a 256 -c contract.sha256` run inside a copy of the `v1/` directory does the same check. [`CHANGELOG.md`](../../CHANGELOG.md) has one line per contract change, with the new contract digest and who must re-vendor.

## Current promotion record

The canonical v1 bytes have SHA-256
`73677c6e577a9098136582539f5515814b8b73e4069a74fd6424d6b74e4553ac`.
The source records in `discogs-ingestion`, `musicbrainz-ingestion`, and
`python-libraries` pin Design commit
`5e89a70f32973d0ad32da01c31695cf004d832f7` with that digest. The current Design revision
retains the same byte-identical vocabulary, but not the same contract: d537560 added three
fixtures on 2026-09-04 (`discogs-non-object-entries`, `discogs-prototype-key-names`, and
`musicbrainz-non-object-mediums`) for the non-object entry and own-property lookup rules
above. The consumers hold the 19 fixtures of 5e89a70, so their mappers are not yet proven
against those two rules. [`CHANGELOG.md`](../../CHANGELOG.md) lists both contract digests
and the re-vendor each consumer owes. Consumer source records are promotion
provenance; each consumer remains responsible for reviewing and validating its vendored
copy.

[`taxonomy/vocabularies.sha256`](../vocabularies.sha256) holds the reviewed SHA-256 of this vocabulary and its two schemas. `just taxonomy` fails when the bytes on disk, that record, and the digest in this promotion record disagree.

## Changing the vocabulary

Add or re-route values in `media-taxonomy.json`, keep mapping keys sorted, add a fixture for any new behaviour, and run `just check`. A new upstream format name is a vocabulary change followed by re-vendoring; it is never a code change in a consumer. Renaming or removing an id, or changing what a target means, is a breaking change and requires a new `taxonomy_version` directory. A change to the vocabulary or one of its schemas carries three more edits in the same reviewed diff: the golden table in [`scripts/vocabulary-golden.test.mjs`](../../scripts/vocabulary-golden.test.mjs) for every key whose target moved or appeared, the new digest in [`taxonomy/vocabularies.sha256`](../vocabularies.sha256), and the promotion record above, which names the new digest and says which consumers still pin the previous one until they re-vendor.

Any change to a file in `v1/`, fixtures included, also regenerates [`v1/contract.sha256`](v1/contract.sha256) with `mise exec -- node scripts/contract-manifests.mjs --write` and adds a line to [`CHANGELOG.md`](../../CHANGELOG.md) that names the new contract digest and every repository that must re-vendor. `just taxonomy` fails until both are in the same reviewed diff. A change to a mapping rule comes with a fixture that proves it, so it moves the contract digest too. A new fixture is a new tracked file, so run `just sync-required-files` and commit the rewritten `scripts/required-files.txt` too. No test pins the number of fixtures or manifest lines or today's digests, so none needs editing for a new format name; [`scripts/media-format-walkthrough.test.mjs`](../../scripts/media-format-walkthrough.test.mjs) follows these steps on a scratch copy and fails if one is missing.
