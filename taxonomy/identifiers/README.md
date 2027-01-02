# Catalog identifier vocabulary

[`v1/identifier-types.json`](v1/identifier-types.json) is the closed identifier vocabulary that [ADR 0011](../../docs/adr/0011-catalog-identifiers-and-manufacturing-credits.md) makes authoritative for the `identifiers` block a Discogs or MusicBrainz releases event carries. It names the seven canonical types, the raw Discogs and MusicBrainz strings each type maps from, the three alias namespaces that mint `provider_aliases` rows under [ADR 0009](../../docs/adr/0009-native-identity-and-provider-aliases.md), and the normalization each namespace applies before a value becomes an `external_id`.

Two schemas accompany it:

- [`v1/identifier-types.schema.json`](v1/identifier-types.schema.json) validates the vocabulary document itself.
- [`v1/identifier-block.schema.json`](v1/identifier-block.schema.json) validates the canonical `identifiers` block that producers attach to every releases event and that every release-shaped store carries.

[`v1/fixtures/`](v1/fixtures/discogs-barcode-and-catalogue-number.json) holds the conformance suite: each file holds a provider, a raw input in the shape the producer sees, and the exact expected block. `just identifiers` validates both schemas as JSON Schema 2020-12 documents, checks the vocabulary's closed sets and mapping rules, proves every fixture against the reference mapper in [`scripts/validation-policy.mjs`](../../scripts/validation-policy.mjs), and proves every expected block against the block schema. Every vendored mapper must reproduce these outputs byte for byte after canonical JSON serialisation (sorted object keys, no insignificant whitespace).

## Identifiers

- Canonical type ids are lowercase snake case: `barcode`, `matrix_runout`, `label_code`, `rights_society`, `asin`, `other`, and `catalog_number`.
- The first six are the targets the raw Discogs `identifiers` strings map onto. `catalog_number` has no raw Discogs identifier string behind it: it is lifted from the catalogue number the release's label entries carry, so every namespace that mints an alias has an entry in one list.
- MusicBrainz carries no free-form typed identifiers list: a release resource exposes `barcode` and, per `label-info` entry, `catalog-number` as dedicated fields rather than a list of `{type, value}` pairs. Both map onto the same `barcode` and `catalog_number` canonical types Discogs uses, keyed by the MusicBrainz field name itself in `identifier-types.json`'s `musicbrainz.types`.
- Three types are alias namespaces and declare the ADR 0009 provider they mint into: `barcode` mints `barcode`, `catalog_number` mints `catalog_number`, and `matrix_runout` mints `matrix`. `label_code`, `rights_society`, `asin`, and `other` mint nothing and are stored in the block only.
- Every alias is minted with `source: catalog`, because the value came from the provider's own record.

## Mapping rules

- An entry in the raw `identifiers` list must be a plain object carrying a non-empty `type` and a non-empty `value` after trimming. A `null`, an array, a bare string or number, a missing type, or an empty value is skipped entirely and never recorded under `unmapped` — it never named an identifier.
- A raw type the vocabulary knows maps to its canonical type. A raw type it does not know maps to `other` **and** is recorded under `unmapped.types`. A raw type it knows and deliberately routes to `other` — `ISRC`, `Price Code`, `SPARS Code`, `Mastering SID Code`, `Mould SID Code`, `Pressing Plant ID` — is not recorded there, because it is mapped rather than unrecognised. The raw string survives under the item's `source.type` either way, so nothing is dropped and coverage stays measurable.
- A label entry contributes a `catalog_number` item when its `catno` is non-empty after trimming and is not the absent marker `none`, compared without case. Its `source.type` is `null` and its `source.field` is `labels[].catno`.
- A MusicBrainz release's `barcode` field contributes a `barcode` item when it is non-empty after trimming; MusicBrainz represents an absent barcode as `null`, not a sentinel string, so a missing or blank value is skipped. Each `label-info` entry contributes a `catalog_number` item the same way Discogs' `labels[].catno` does, from its `catalog-number` field. Both source fields carry `source.type: null` and are recorded under `source.field` as `barcode` and `label-info[].catalog-number` respectively — MusicBrainz has no analogue of `absent_catalog_number`.
- Every vocabulary lookup is an own-property lookup, never a bare bracket access. An upstream type that happens to match an inherited `Object.prototype` member — `constructor`, `toString`, `hasOwnProperty`, `__proto__` — must still land in `unmapped` rather than silently resolving to that inherited value.
- Aliases are derived from the items: each item whose type is an alias namespace yields one `{provider, external_id}` pair, normalised by that namespace's rule, and an empty result yields none. Pairs are de-duplicated, so the same barcode written two ways is one alias and two items.
- Normalization is exactly three rules. `digits_only` keeps the ASCII digits in order; `upper_collapse_space` trims, collapses each run of whitespace to one space, and upper-cases; `collapse_space` trims and collapses whitespace but preserves case, because the characters stamped into a run-out groove are the evidence.
- `items` keep source order, with the label-derived entries after the identifier-derived ones. `types`, `aliases`, and `unmapped.types` are sorted and de-duplicated by Unicode code point, not by UTF-16 code unit — a distinction that only surfaces for astral characters. Every field is present, with `null` when unknown.

## Documentation consulted

The canonical type ids and the alias namespaces are this organization's own design, recorded in ADR 0011. The raw Discogs strings they map from are not: they are the strings Discogs itself emits.

They were taken from Discogs' published release API reference — the `identifiers` array of the release resource at `https://api.discogs.com/releases/{release_id}`, which the [Discogs data dumps documentation](https://data.discogs.com/) names as the specification the monthly XML dumps are formatted against. The endpoint was read directly on **2026-09-14** over a sample of 246 release resources, and the union of the `type` values it returned is the twelve strings this vocabulary maps:

`ASIN`, `Barcode`, `ISRC`, `Label Code`, `Mastering SID Code`, `Matrix / Runout`, `Mould SID Code`, `Other`, `Pressing Plant ID`, `Price Code`, `Rights Society`, `SPARS Code`.

A sample is evidence, not an enumeration: Discogs publishes no closed list of identifier types, and a rarer string certainly exists. That is precisely why an unrecognised type is preserved under `unmapped.types` and surfaced in the producer's data-quality report rather than dropped — adding it later is a vocabulary change followed by re-vendoring, never a code change in a consumer.

The MusicBrainz field names are not this organization's design either: `barcode` and `label-info[].catalog-number` are the field names MusicBrainz's own Release JSON representation uses on the release resource at `https://musicbrainz.org/ws/2/release/{mbid}`, documented at the [MusicBrainz API examples and search response reference](https://musicbrainz.org/doc/MusicBrainz_API). Unlike Discogs' `identifiers` array, a MusicBrainz release exposes no typed list of identifiers: `barcode` is a single scalar field (`null` when absent) and each `label-info` entry carries at most one `catalog-number`, so the vocabulary keys `musicbrainz.types` by those two field names rather than by an upstream `type` string.

## Vendoring rule

The vocabulary is vendored verbatim, byte for byte, into every repository that computes or reads the identifiers block, beginning with `discogs-ingestion`, `musicbrainz-ingestion`, and `python-libraries`. A vendored copy sits beside a source record naming the design commit and the SHA-256 of this file, and each repository's check gate fails when the copy drifts from that record. Compute the digest from the exact bytes of the file:

```console
shasum -a 256 taxonomy/identifiers/v1/identifier-types.json
```

`just publication-readiness` prints the same digest as `identifier_types_sha256` next to the catalog, media, identity, event, and company-role digests, so consumers can pin a reviewed commit and its vocabularies together.

## Contract manifest

The vocabulary digest alone does not cover what consumers vendor: they also vendor its two schemas and replay every fixture in `v1/fixtures/`. [`v1/contract.sha256`](v1/contract.sha256) lists the SHA-256 of every file in `v1/`, and its own SHA-256 is the contract digest, which `just publication-readiness` prints as `identifiers_contract_sha256`. A consumer pins the contract digest in its source record next to the vocabulary digest and checks its vendored copies against the manifest; `shasum -a 256 -c contract.sha256` run inside a copy of the `v1/` directory does the same check. [`CHANGELOG.md`](../../CHANGELOG.md) has one line per contract change, with the new contract digest and who must re-vendor.

## Current promotion record

<!-- BEGIN vocabulary-consumers: generated by `just vocab-sync` from taxonomy/consumers.json. Do not edit by hand. -->

The canonical v1 bytes have SHA-256
`87b844a20f35d45e7ba176df58d6ccf3d7bc88beecda90457b1a2afb3432fb34`.
The source records in `discogs-ingestion`, `musicbrainz-ingestion`, and `python-libraries` were read at each repository's `main` on 2027-01-02:

| Consumer | Source record | Vocabulary pinned | Schemas and fixtures pinned | Contract digest pinned |
| --- | --- | --- | --- | --- |
| `discogs-ingestion` | [`contracts/catalog-events/vocab/source.json`](https://github.com/groovemap-music/discogs-ingestion/blob/acacef677a6c2a2108afe9209c98b31be6d8a3d1/contracts/catalog-events/vocab/source.json) | `87b844a2` at [`5bfdf10`](https://github.com/groovemap-music/design/commit/5bfdf1005c5d95c99143e8c2acd189e127e1cb10) (current) | 2 of 2 schemas and 0 of 12 fixtures at [`5bfdf10`](https://github.com/groovemap-music/design/commit/5bfdf1005c5d95c99143e8c2acd189e127e1cb10) | not pinned |
| `musicbrainz-ingestion` | [`contracts/catalog-events/vocab/identifiers-source.json`](https://github.com/groovemap-music/musicbrainz-ingestion/blob/21e263322e045db3b253a286f4e7106effc3f984/contracts/catalog-events/vocab/identifiers-source.json) | `87b844a2` at [`5bfdf10`](https://github.com/groovemap-music/design/commit/5bfdf1005c5d95c99143e8c2acd189e127e1cb10) (current) | 2 of 2 schemas and 0 of 12 fixtures at [`5bfdf10`](https://github.com/groovemap-music/design/commit/5bfdf1005c5d95c99143e8c2acd189e127e1cb10) | not pinned |
| `python-libraries` | [`src/common/identifier_vocabulary/source.json`](https://github.com/groovemap-music/python-libraries/blob/767308d482e39b00ad5d956515f02264da8b251b/src/common/identifier_vocabulary/source.json), [`tests/fixtures/identifiers/source.json`](https://github.com/groovemap-music/python-libraries/blob/767308d482e39b00ad5d956515f02264da8b251b/tests/fixtures/identifiers/source.json) | `87b844a2` at [`5bfdf10`](https://github.com/groovemap-music/design/commit/5bfdf1005c5d95c99143e8c2acd189e127e1cb10) (current) | 2 of 2 schemas and 12 of 12 fixtures at [`5bfdf10`](https://github.com/groovemap-music/design/commit/5bfdf1005c5d95c99143e8c2acd189e127e1cb10) | not pinned |

The contract digest is `ae07aac161395b10d1bfd53fd9c91fff2f0267820a87f4feac691067e47caa82`. It covers every file in `v1/`.
`discogs-ingestion`, `musicbrainz-ingestion`, and `python-libraries` do not pin it, so a file there is pinned only where the table counts it.
`just catalog` proves that each pinned commit is in this repository's history and holds exactly the pinned bytes.
It cannot see what a consumer changed after that date.

<!-- END vocabulary-consumers -->

The [catalog-identifiers program](../../docs/programs/catalog-identifiers.md) planned these promotions.
Consumer source records are promotion provenance; each consumer remains responsible for
reviewing and validating its vendored copy.

[`taxonomy/vocabularies.sha256`](../vocabularies.sha256) holds the reviewed SHA-256 of this vocabulary and its two schemas. `just identifiers` fails when that file, the contract manifest, or the generated part of this promotion record differs from the bytes on disk, and names `just vocab-sync`, which rewrites them.

## Changing the vocabulary

Add or re-route a raw Discogs string in `identifier-types.json`, keep the mapping keys sorted, add a fixture for any new behaviour, and run `just check`. A new upstream type string is a vocabulary change followed by re-vendoring; it is never a code change in a consumer. Adding a canonical type, changing which types mint aliases, or changing a normalization rule is a breaking change: an alias `external_id` computed under an old rule is already stored, so it requires a new `vocabulary_version` directory and its own decision about the rows already minted. A change to the vocabulary or one of its schemas carries one more hand edit in the same reviewed diff: the golden table in [`scripts/vocabulary-golden.test.mjs`](../../scripts/vocabulary-golden.test.mjs), for every key whose target moved or appeared.

After any change to a file in `v1/`, fixtures included, run `just vocab-sync`. It rewrites every copy of what changed: the digests in [`taxonomy/vocabularies.sha256`](../vocabularies.sha256), [`v1/contract.sha256`](v1/contract.sha256), the promotion record above, and the required-file list. It prints the new contract digest: add a line to [`CHANGELOG.md`](../../CHANGELOG.md) that names it and every repository that must re-vendor. `just identifiers` fails until the copies and that line are in the same reviewed diff. A change to a mapping rule comes with a fixture that proves it, so it moves the contract digest too.
