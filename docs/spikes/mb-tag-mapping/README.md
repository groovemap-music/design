# Spike: MusicBrainz tags onto the Discogs genre/style tree

The code, tests and model response caches this page describes were removed from this tree; read or run them at [`docs/spikes/mb-tag-mapping/` in commit `36db27b`](https://github.com/groovemap-music/design/tree/36db27b72efa0685086f24a7561fff39b3710d28/docs/spikes/mb-tag-mapping). Only the write-up, the sample and input data, and the results stay here.

Evidence received from the MusicBrainz graph enricher service repository.

**Verdict: GO for an offline reviewed lookup.** The write-up is
[`docs/tag-mapping-spike.md`](docs/tag-mapping-spike.md). The lookup it produced is
[`taxonomy/mb-tag-genre/`](../../../taxonomy/mb-tag-genre/README.md) under
[ADR 0020](../../adr/0020-mb-tag-genre-lookup.md).

## Provenance

| | |
| --- | --- |
| Source repository | `groovemap-music/musicbrainz-graph-enricher` |
| Source commit | `bff27eaa6c94a7d3b9951c5c6a92d5fc8c021cb4` (epic head, 2026-12-24) |
| Source bead | `gm-musicbrainz-graph-enricher-569` (spike), moved by `gm-musicbrainz-graph-enricher-uzf6` |
| Received by | `gm-design-owi0.3` |

Every file was copied byte for byte and keeps its path relative to the source repository
root, under this folder:

| Source path | Path here |
| --- | --- |
| `spikes/tag-mapping/` (harness, data, `data/captures/claude_cache.json` and `jev_cache.json`, results) | `spikes/tag-mapping/` |
| `scripts/spike_tag_capture.py`, `spike_tag_mapping.py`, `spike_taxonomy_export.py` | `scripts/` |
| `tests/test_tag_capture_spike.py`, `tests/test_tag_mapping_spike.py` | `tests/` |
| `docs/tag-mapping-spike.md` | `docs/tag-mapping-spike.md` |

The files import nothing from the service package (`brainzgraphinator`). They are kept as
they were: `spikes/tag-mapping/README.md` and the write-up link to each other by their
original relative paths, which still resolve inside this folder.

The two LLM caches hold response captures only: hashed request keys, tags, chosen paths,
probabilities, token counts, latencies and timestamps. They were scanned for credentials and
personal data before they were committed, and none was found.

## Rerun

The tests need only Python 3 and `pytest`. They use synthetic fixtures, make no network
calls and need neither the service package nor any provider SDK:

```sh
cd docs/spikes/mb-tag-mapping
uv run --no-project --with pytest python -m pytest -p no:cacheprovider tests
```

The harness reruns offline from the committed caches (see "Reproduce" in
[`spikes/tag-mapping/README.md`](spikes/tag-mapping/README.md)). Rebuilding the vocabulary
or the Discogs tree needs the public dumps named there. `--live` runs make paid provider
calls and need credentials, so do not use them from a repository check.
