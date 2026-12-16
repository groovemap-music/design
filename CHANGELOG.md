# Changelog

This file records changes to the contracts other GrooveMap repositories vendor from Design. A contract is everything in one vendored `v1` directory: the vocabulary, its schemas, and every conformance fixture. Each directory's `contract.sha256` lists the SHA-256 of each of those files, and the SHA-256 of `contract.sha256` itself is the contract digest a consumer pins:

| Contract | Manifest | Vendored by |
| --- | --- | --- |
| `media` | [`taxonomy/media/v1/contract.sha256`](taxonomy/media/v1/contract.sha256) | `discogs-ingestion`, `musicbrainz-ingestion`, `python-libraries` |
| `identity` | [`taxonomy/identity/v1/contract.sha256`](taxonomy/identity/v1/contract.sha256) | `python-libraries` |
| `events` | [`taxonomy/events/v1/contract.sha256`](taxonomy/events/v1/contract.sha256) | `python-libraries` |
| `identifiers` | [`taxonomy/identifiers/v1/contract.sha256`](taxonomy/identifiers/v1/contract.sha256) | `discogs-ingestion`, `musicbrainz-ingestion`, `python-libraries` |
| `company-roles` | [`taxonomy/company-roles/v1/contract.sha256`](taxonomy/company-roles/v1/contract.sha256) | `discogs-ingestion`, `python-libraries` |

`just publication-readiness` prints each contract digest as `<contract>_contract_sha256`. A consumer compares the digest it pinned with the latest line for that contract below: if they differ, every line after the one it pinned is a change it has not re-vendored.

## Contract changes

One line per contract change, oldest first. Every change to a file a manifest lists (a fixture added, edited, or removed, a schema or vocabulary edit) regenerates that manifest with `mise exec -- node scripts/contract-manifests.mjs --write` and adds a line here in the same reviewed diff, naming the new contract digest and every repository that must re-vendor. `just check` fails until both are present. The lines before 2026-12-15 were reconstructed from the history; their digests are the manifests those commits would have produced.

| Date | Contract | Contract SHA-256 | Change | Must re-vendor |
| --- | --- | --- | --- | --- |
| 2026-09-03 | media | `2e15f3f863bffb3cd49a8d0aadd3a00becb32addd5cf39f97042e0416ad39196` | Published v1 at 5e89a70: the vocabulary, its two schemas, and 19 fixtures. The commit every consumer's source record pinned. | discogs-ingestion, musicbrainz-ingestion, python-libraries |
| 2026-09-04 | media | `5b851c588d3c983e7a3aa3834b59de5067bc864de0a8dd6ab7fc82256a6a1f5e` | d537560 added three fixtures for two mapping rules: a non-object format or medium entry is skipped (`discogs-non-object-entries`, `musicbrainz-non-object-mediums`) and a key named after an `Object.prototype` member is unmapped (`discogs-prototype-key-names`). The vocabulary and schemas are unchanged. As of 2026-12-15 no consumer had re-vendored: each still held the 19 fixtures of 5e89a70. | discogs-ingestion, musicbrainz-ingestion, python-libraries |
| 2026-09-13 | identity | `4adf9b108754b603f9898be4f8749419bee172e3dc5e9b7436bcc01f6771656d` | Published v1 at 14aa2d7: the vocabulary and its schema. | python-libraries |
| 2026-09-13 | events | `12445eb67793dee3a30c739e98a0cb0b4be96cebe1edf861b549d6b35af51b76` | Published v1 at 14aa2d7: the vocabulary, its three schemas, and 22 fixtures. | python-libraries |
| 2026-09-14 | identifiers | `63021c7815469bed65238f89cd2757de9d55cc897f5ed2d26caead0e264858fa` | Published v1 at d06e157: the vocabulary, its two schemas, and 10 fixtures. | discogs-ingestion, musicbrainz-ingestion, python-libraries |
| 2026-09-14 | company-roles | `88456abbed13350f693053bfb087c5bf570a2047f8a09ddb17a2e04885223144` | Published v1 at d06e157: the vocabulary, its two schemas, and 10 fixtures. | discogs-ingestion, python-libraries |
| 2026-09-15 | events | `54c02c06a18adc99bb526bffc0f7d8145e8b336bb7bef28451d9c3d6bf62043b` | 5bfdf10 added the `fit` surface: five event types, edits to all three schemas, and five `event-fit-*` fixtures. | python-libraries |
| 2026-09-15 | identifiers | `ae07aac161395b10d1bfd53fd9c91fff2f0267820a87f4feac691067e47caa82` | 5bfdf10 admitted MusicBrainz as an identifier block source: edits to the vocabulary and both schemas, and two `musicbrainz-*` fixtures. | discogs-ingestion, musicbrainz-ingestion, python-libraries |
| 2026-12-16 | events | `a06e4230671887372d739d09b484da082dccd54a899d9d3222ba9e5e68c121b8` | `event-types.schema.json` no longer holds its own copy of the surfaces and event types (a count and two enumerations), so adding a type under ADR 0010 is additive within version 1 as the README describes. The vocabulary, both envelope schemas, and every fixture are unchanged. | python-libraries |
