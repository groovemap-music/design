# Publication readiness

GrooveMap's current publication state is 20 public repositories plus the private `infra`
and `planning-archive` boundaries. Visibility remains a separately reviewed infrastructure
concern. This repository's review process prepares immutable evidence for future catalog,
taxonomy, or brand promotions; it does not change visibility, publish a release, or mutate
organization settings.

Run the handoff from a clean reviewed commit:

```console
just publication-readiness
```

The command first runs the complete credential-free `just check` gate. That gate verifies local links, the canonical 22-repository catalog and its closed schema, public-content safety, deterministic brand rendering, byte identity of reviewed assets, licensing, packaging, and both worktree and full-history secret scans. It then prints a JSON handoff containing:

- the exact design commit;
- the SHA-256 of `catalog/repositories.json`;
- the SHA-256 and version of `taxonomy/media/v1/media-taxonomy.json`;
- the SHA-256 and version of `taxonomy/identity/v1/identity-vocabulary.json` and `taxonomy/events/v1/event-types.json`;
- the SHA-256 and version of `taxonomy/identifiers/v1/identifier-types.json` and `taxonomy/company-roles/v1/company-roles.json`;
- the path and SHA-256 of the reviewed-digest manifest `taxonomy/vocabularies.sha256` and of the brand asset manifest `brand/assets.sha256`;
- for each of those five vocabularies, the path, SHA-256, and file count of its contract manifest `v1/contract.sha256`, which covers the vocabulary, its schemas, and every conformance fixture (the digest consumers pin; [`CHANGELOG.md`](CHANGELOG.md) records each contract change and who must re-vendor);
- `pinned_files`: the SHA-256 of every file a consumer pins, as one map from path to digest. It is derived, not listed by hand: everything each contract manifest covers (so the event, impression, identifier-block, and company-block schemas, and every fixture), each contract manifest, the catalog, and the two manifests above;
- the catalog repository count and schema version, and the vocabulary term counts, which are reported as found and never checked against a fixed number;
- the sorted source-owned ingestion repository identities; and
- an explicit statement that no publication action was performed.

The handoff compares the digest of every pinned file before and after it validates, so a file that changes in between fails it and is named, while an additive change that was reviewed and recorded (a vocabulary term, a fixture) passes with its new digests.

Infrastructure may pin those values after its own review without copying private operational
configuration into this repository. A later reviewer can regenerate the handoff from the
same commit and compare it byte-for-byte before authorizing any downstream promotion. The
handoff is provenance, not permission to modify a consumer or its visibility.
