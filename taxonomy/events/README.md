# First-party event vocabulary

[`v1/event-types.json`](v1/event-types.json) is the version 1 event-type vocabulary that [ADR 0010](../../docs/adr/0010-first-party-events-consent-and-deletion.md) makes authoritative for every producer and every reader of the `activity` schema. ADR 0010 closes the naming rule, not the set: adding a type is additive within version 1 and requires a new surface or a new verb under that rule. It names the surfaces, the event types those surfaces emit, the two consent purposes an envelope can snapshot, and the payload schema each type carries as an inline `$defs` entry. This file is the one place the set of surfaces and types is declared: the schemas and the check gate derive their rules from it, and the envelope enumerations are checked against it.

Three schemas accompany it:

- [`v1/event-types.schema.json`](v1/event-types.schema.json) validates the vocabulary document itself.
- [`v1/event-envelope.schema.json`](v1/event-envelope.schema.json) validates the typed envelope every row of `activity.events` carries.
- [`v1/impression.schema.json`](v1/impression.schema.json) validates the row of `activity.impressions` that records a ranked item as it was shown.

[`v1/fixtures/`](v1/fixtures/event-search-query.json) holds the conformance suite: one valid example per event type, valid examples of both envelopes, and the rejections the contract must produce. Each file holds a name, the envelope it exercises, whether it is valid, and the document itself; an invalid file also names the rejection it proves. `just events` validates all three schemas as JSON Schema 2020-12 documents, validates the vocabulary, proves every valid document against its envelope and every payload against the schema its event type names, and proves that every invalid document is rejected.

## Naming rule

Event ids are lowercase `<surface>.<past-tense verb>`: an event names something that happened, not something a user might do. The verb's final word is a regular past tense ending in `ed` or one of the irregular forms the vocabulary declares (`shown`, `hidden`). Two version 1 types, `search.query` and `search.result_impression`, name the record rather than the act; they are carried forward verbatim from ADR 0010, the vocabulary declares them as a closed pair, and the check gate rejects any new type that is not a past-tense verb.

Adding a type is additive within version 1 and requires a new surface or a new verb under that rule. Renaming or removing a type is a new vocabulary version, because a stored `event_type` is historical data that the immutability trigger will not let anyone rewrite.

## Envelope rules

- Every column ADR 0010 names is present on the wire. A column whose value is unknown at write time is an explicit `null`, so a row never omits a field it simply lacks a value for.
- `occurred_at` and `recorded_at` are separate, which is what keeps a late or replayed write honest. `idempotency_key` is unique together with `occurred_at`, which is what makes a retried write safe inside a partitioned table.
- `consent_purposes` is the snapshot of the purposes active at the moment of the write. It is required and may be empty. An empty array records that no purpose was active, which is not the same as the field being absent, and the check gate proves that an envelope missing the field is rejected.
- Events reference `subject_id`, never a user id. The link between the two lives in `activity.user_subjects` and is one row to remove.
- An impression carries `policy_id`, `candidate_set_id`, `position`, and `propensity` because none of the four can be recovered after the request returns. Positions are one-based. Outcomes are not columns on the impression: opened, saved, dismissed, and hidden are events whose payload carries the `impression_id`, which keeps the impression row immutable and lets one impression carry several outcomes.

## Vendoring rule

The vocabulary and both envelope schemas are vendored verbatim, byte for byte, into `python-libraries`, whose `common.events` module in `groovemap-runtime` builds and validates envelopes. The repositories that write or read first-party events, including `catalog-api`, `analytics-engine`, and `mcp-server`, consume it through their pinned `groovemap-runtime` revision rather than vendoring their own copy. A vendored copy sits beside a source record naming the design commit and the SHA-256 of this file, and each repository's check gate fails when the copy's digest differs from that record. Compute the digest from the exact bytes of the file:

```console
shasum -a 256 taxonomy/events/v1/event-types.json
```

`just publication-readiness` prints the same digest as `event_types_sha256` next to the catalog, media, and identity digests, so consumers can pin a reviewed commit and its vocabularies together.

## Contract manifest

The vocabulary digest alone does not cover what consumers vendor: they also vendor its three schemas and replay every fixture in `v1/fixtures/`. [`v1/contract.sha256`](v1/contract.sha256) lists the SHA-256 of every file in `v1/`, and its own SHA-256 is the contract digest, which `just publication-readiness` prints as `events_contract_sha256`. A consumer pins the contract digest in its source record next to the vocabulary digest and checks its vendored copies against the manifest; `shasum -a 256 -c contract.sha256` run inside a copy of the `v1/` directory does the same check. [`CHANGELOG.md`](../../CHANGELOG.md) has one line per contract change, with the new contract digest and who must re-vendor.

## Current promotion record

The canonical v1 bytes have SHA-256
`920a63d1eda5e909e6d6bd4850df005a17e592fbfc6f8f3152a15833f74fa8ad`.
This digest reflects the `fit` surface added after wave 0 published; see
[the program's addendum](../../docs/programs/native-identity-and-events.md#post-wave-0-addition-the-fit-surface)
for the re-vendoring order it set. The source record in `python-libraries`
(`src/common/event_vocabulary/source.json`) pins Design commit
`5bfdf1005c5d95c99143e8c2acd189e127e1cb10` with that digest and the digests of both envelope
schemas.
Consumer source records are promotion provenance; each consumer remains responsible for
reviewing and validating its vendored copy.

[`taxonomy/vocabularies.sha256`](../vocabularies.sha256) holds the reviewed SHA-256 of this vocabulary and its three schemas. `just events` fails when the bytes on disk, that record, and the digest in this promotion record disagree.

## Changing the vocabulary

Adding an event type (a new verb on a surface, or a new surface) takes these edits, all in one reviewed diff. Neither `v1/event-types.schema.json` nor the check gate holds a list or a count of types, so nothing else changes; [`scripts/event-type-walkthrough.test.mjs`](../../scripts/event-type-walkthrough.test.mjs) applies every step below to a scratch copy, runs the gate, and proves that leaving out any one step fails it.

1. **Vocabulary.** Add the type to `event_types` in [`v1/event-types.json`](v1/event-types.json), after the other types of its surface. A new surface also goes in `surfaces` there, in the position its types take.
2. **Payload.** Add the type's payload schema under `$defs` in [`v1/event-types.json`](v1/event-types.json), closed with `additionalProperties: false`, unless the type reuses an existing one.
3. **Envelope.** Add the id to the `eventTypeId` enumeration in [`v1/event-envelope.schema.json`](v1/event-envelope.schema.json), in the same position it has in the vocabulary.
4. **Impression surface.** For a new surface only, add the surface to the `surfaceId` enumeration in [`v1/impression.schema.json`](v1/impression.schema.json).
5. **Fixture.** Add a valid fixture for the new type to [`v1/fixtures/`](v1/fixtures/event-search-query.json), named `event-<surface>-<verb>.json` with dashes for underscores. Fixtures are synthetic and carry no real subject, session, or catalog identifier.
6. **Golden table.** Add the type to `EVENT_TYPES`, and a new payload to `EVENT_PAYLOADS`, in [`scripts/vocabulary-golden.test.mjs`](../../scripts/vocabulary-golden.test.mjs). This is the reviewed copy that makes a rename or a removal visible: those are a new vocabulary version, not an edit within version 1.
7. **Reviewed digests.** Record the new SHA-256 of every changed vocabulary and schema file (`shasum -a 256 taxonomy/events/v1/*.json`) in [`taxonomy/vocabularies.sha256`](../vocabularies.sha256).
8. **Promotion record.** Name the new digest of `v1/event-types.json` in the [promotion record](#current-promotion-record) above, and say which consumers still pin the previous one until they re-vendor.
9. **Contract manifest.** Regenerate [`v1/contract.sha256`](v1/contract.sha256) with `mise exec -- node scripts/contract-manifests.mjs --write`.
10. **Changelog.** Add a line to [`CHANGELOG.md`](../../CHANGELOG.md) that names the new contract digest and every repository that must re-vendor.
11. **ADR record.** Add the id to the list in the newest dated amendment of [ADR 0010](../../docs/adr/0010-first-party-events-consent-and-deletion.md#amendments), or open a new dated amendment with its own list. The golden table test fails when the ADR's lists and the vocabulary differ.
12. **Required files.** Run `mise exec -- just sync-required-files` so [`scripts/required-files.txt`](../../scripts/required-files.txt) lists the new fixture, and commit the change. `just policy-check` fails while a tracked fixture is not listed, and while a listed file is missing.

Then run `just check`. `just events` fails until steps 1 to 5 and 7 to 10 agree, `just test` fails until steps 6 and 11 do, and `just policy-check` fails until step 12 does.

Any other change to a file in `v1/`, fixtures included, takes steps 9 and 10. A change to the vocabulary or one of its schemas also takes step 7, step 8 when `v1/event-types.json` itself changed, and step 6 for every key whose target moved or appeared. A change to a mapping rule comes with a fixture that proves it, so it moves the contract digest too.
