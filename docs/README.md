# Public architecture decisions

These records describe stable, public boundaries for the GrooveMap organization. They explain ownership and contribution expectations without carrying credentials, provider identifiers, access policy, deployment values, or unpublished planning details.

Accepted records remain historical evidence. When implementation changes or clarifies an
accepted boundary, the record retains its original decision and adds a dated amendment or
an explicit supersession. The repository catalog and program status documents describe the
maintained current state.

- [ADR 0001: Repository ownership boundary](adr/0001-repository-ownership-boundary.md)
- [ADR 0002: Shared automation boundary](adr/0002-shared-automation-boundary.md)
- [ADR 0003: AGPL and commercial licensing model](adr/0003-agpl-commercial-licensing.md)
- [ADR 0004: Beadhive-compatible branch policy](adr/0004-beadhive-compatible-branch-policy.md)
- [ADR 0005: Source-owned catalog ingestion repositories](adr/0005-source-owned-catalog-ingestion.md)
- [ADR 0006: OpenTelemetry metrics and Grafana dashboards](adr/0006-opentelemetry-metrics.md)
- [ADR 0007: Canonical media taxonomy and media-neutral product core](adr/0007-canonical-media-taxonomy.md)
- [ADR 0008: VictoriaMetrics backend, distributed tracing, runtime metrics, and alerting](adr/0008-victoriametrics-tracing-runtime-alerting.md)
- [ADR 0009: Native identity and provider aliases](adr/0009-native-identity-and-provider-aliases.md)
- [ADR 0010: First-party events, consent, and deletion closure](adr/0010-first-party-events-consent-and-deletion.md)
- [ADR 0011: Catalog identifiers, manufacturing credits, and release country](adr/0011-catalog-identifiers-and-manufacturing-credits.md)
- [ADR 0012: Catalog graph engine and the PostgreSQL SQL/PGQ evaluation](adr/0012-postgresql-property-graph-migration.md) records the 2026-10-02 amendment that keeps Neo4j authoritative after SQL/PGQ was reverted from PostgreSQL 19, and the 2026-11-30 amendment that lifts the PostgreSQL 19 image hold.
- [ADR 0013: pgvector in PostgreSQL for catalog embeddings](adr/0013-pgvector-catalog-embeddings.md)
- [ADR 0014: Ownership of cross-catalog release-edition candidates](adr/0014-cross-catalog-edition-candidates.md)
- [ADR 0015: Valkey replaces Redis](adr/0015-valkey-replaces-redis.md)
- [ADR 0016: Strata, the level-of-detail bi-temporal graph view](adr/0016-strata-graph-view.md) records the GO verdicts for concepts A to D, the 3D renderer, routes and stores, state vocabularies, clocks, and data rules. Concept D's backfill branch, backfill from the full export and then record live, is decided by its 2026-10-24 amendment.
- [ADR 0017: Broker metrics come from rabbitmq_prometheus](adr/0017-broker-metrics-from-rabbitmq-prometheus.md)
- [ADR 0018: The operations console is one authenticated, data-driven shell](adr/0018-operations-console-single-shell.md) records the authenticated single shell, the `catalog-api` session boundary, VictoriaMetrics history with 90-day retention, and retirement of the PostgreSQL metrics tables. The Overview uses an entity by consumer matrix as its primary view, with run progress and an ETA headline as a secondary view, and the flow diagram is not adopted.
- [ADR 0019: Placement and evidence boundaries for metadata and collection prototypes](adr/0019-metadata-and-collection-prototype-boundaries.md) places eight bounded prototypes on existing owners and surfaces, separates catalog, owner, and operator evidence, and keeps production candidate generation and launch separately gated.
- [ADR 0020: MusicBrainz tag to Discogs genre and style lookup (mb-tag-genre/v1)](adr/0020-mb-tag-genre-lookup.md) records a reviewed, versioned offline lookup from MusicBrainz tags to the Discogs genre and style tree: string match first, then two pinned model proposals, with every model-proposed genre reviewed by a person and no model call outside an offline batch. The v1 lookup is a draft until that review is done (see [the top README](../README.md)).
- [ADR 0021: No Apple Music ingestion (NO-GO)](adr/0021-apple-music-ingestion-no-go.md) records
  that the public terms reviewed do not permit Apple Music as catalog enrichment, that its
  incremental value is unmeasured, the written permission that would reopen the provider, and the
  open operator decisions.
- [ADR 0022: setlist.fm is not ingested](adr/0022-setlistfm-not-ingested.md) records the NO-GO, the empty approved scope, the unresolved operator decisions, and the two written licences that would reopen the provider.
- [ADR 0023: No Last.fm ingestion (NO-GO, defer)](adr/0023-lastfm-ingestion-no-go.md) records that no intended GrooveMap use of Last.fm data is cleared under the published terms, that its coverage and value are unmeasured, the written permission and licence that would reopen the provider, and the open operator decisions.
- [ADR 0024: TheAudioDB is not ingested](adr/0024-theaudiodb-not-ingested.md) records the NO-GO on integrating TheAudioDB, why the published terms do not establish GrooveMap's use, its unmeasured value, and the written permission and operator decisions that would reopen it.
- [ADR 0025: No Cover Art Archive ingestion (NO-GO)](adr/0025-cover-art-archive-ingestion-no-go.md)
  records that no right to use the images was found, that coverage and identity fit are
  unmeasured, the permissions that would reopen the provider, and the open operator decisions.
- [ADR 0026: No SecondHandSongs ingestion (NO-GO)](adr/0026-secondhandsongs-ingestion-no-go.md) records that no permitted path exists to acquire or use the data, that coverage and value are not measured, and the licences and operator questions that would reopen the provider.
- [ADR 0027: No Spotify ingestion (NO-GO)](adr/0027-spotify-ingestion-no-go.md) records the NO-GO on Spotify as a data provider: no permitted path was established, coverage was not measured, and only written permission or a material change to the public terms reopens it. Links to Spotify from other sources are not decided.
- [Prototype integration readiness and release evidence](programs/prototype-integration-readiness.md) records published API/schema revisions, acknowledged coordination status, reserved future integration seats, consumer waits, and the separate promotion and exposure gates.

## Provider research

- [Provider licensing and commercial use](research/provider-licensing.md) compares Discogs,
  MusicBrainz, and twelve candidate providers, including commercial permissions, API and
  redistribution restrictions, required agreements, and links to official terms.

## Program rollout plans

- [Media-taxonomy program rollout](programs/media-taxonomy.md) records the completed delivery of ADR 0007 across the organization in five waves.
- [Native identity and first-party events program rollout](programs/native-identity-and-events.md) records the delivery of ADR 0009 and ADR 0010: waves 1 to 4 and the later `fit` surface have landed on each owning repository's `main`. It keeps the four-wave plan of record, the artifacts each wave pins, and the gaps it deliberately leaves to their own records.
- [Catalog-identifiers program rollout](programs/catalog-identifiers.md) records the delivery of ADR 0011 across the organization in five waves. Waves 0 to 4 are implemented, including mcp-server's company-credit surface, and wave 5's released-image identifier-lookup smoke passed.
- [PostgreSQL SQL/PGQ pause and Neo4j continuity program](programs/neo4j-to-postgresql-graph.md) records the stopped cutover, preservation refs, retained relational consumers, and owner-hive pause work required by ADR 0012's 2026-10-02 amendment.
- [Strata program rollout](programs/strata.md) tracks delivery of ADR 0016 across repositories: the M1 to M6 molecules, the order, the cross-repository handoffs, and the first-deployment checks.

## Design spikes

Spike code under `docs/spikes/` is archived evidence: it is not linted, tested or dependency-monitored, and `just audit` lists its manifests, lockfiles and Dockerfiles without auditing them. Each spike keeps the code and pinned environment its measurement ran with, so the
report can be reproduced; none of it is part of what this repository ships.

- [SecondHandSongs coverage and identity fit](spikes/gm-design-kbki-secondhandsongs-fit.md)
  records the measurement as blocked on access rights (NO-GO, nothing sampled), with the
  proposed thresholds, sample plan, entity mappings, and unblocking conditions.
- [SecondHandSongs acquisition and reuse boundaries](spikes/gm-design-ftwk-secondhandsongs-rights.md)
  records the NO-GO on acquiring SecondHandSongs data without written authorization and a
  commercial licence, the conflict between its published licence statements, and the open
  operator questions.
- [setlist.fm acquisition and reuse boundaries](spikes/gm-design-235o-setlistfm-rights.md)
  records the NO-GO on ingestion under the published terms (non-commercial use, short-period
  caching only, no redistribution right), the identity-mapping gaps, and the open maintainer
  questions.
- [setlist.fm coverage and identity fit](spikes/gm-design-qozh-setlistfm-fit.md) records the
  measurement as BLOCKED on access rights (nothing sampled or measured), with the proposed
  thresholds and sample design, the identity and schema gaps, and what would unblock it.
- [Apple Music coverage and identity fit](spikes/gm-design-9frs-apple-music-fit.md)
  records the measurement as blocked on access rights (NO-GO, with incremental value
  unmeasured), the unevaluated sample design and thresholds, the missing recording identity,
  and what would unblock it.
- [Apple Music acquisition and reuse boundaries](spikes/gm-design-kgbx-apple-music-rights.md)
  records the NO-GO on Apple Music as catalog enrichment under the public terms, the unknowns,
  and an open operator decision on how the evidence was retrieved.
- [Shared delivery and batch-processing contract](spikes/gm-design-erl.1-delivery-contract.md)
  records the bounded GO decision for a shared settlement policy and a Discogs-only batch engine.
- [pgvector footprint on a shared PostgreSQL 19 instance](spikes/gm-design-chw.1-pgvector-shared-footprint.md)
  records the index-size, recall, latency, and neighbour-tenant measurements behind ADR 0013's
  scope, and the open items it carries forward.
- [Graph embeddings vs the heuristics-2026-09 baseline](spikes/gm-design-chw.2-graph-embeddings-vs-heuristics.md)
  records the GO on the similar-artist gate for FastRP (not Node2Vec), with the candidate-generator
  and novel-collaborator caveats the vector-search decision must weigh.
- [Name-embedding candidate recall for MusicBrainz-Discogs identity](spikes/gm-design-chw.3-identity-name-embeddings.md)
  records the NO-GO on the literal identity gate and the non-Latin signal ADR 0013 leaves open.
- [Semantica for cross-catalog release-edition matching](spikes/gm-design-zwy-semantica-identity-matching.md)
  records the NO-GO on Semantica, the deterministic baseline, and the tie and review-burden
  evidence behind ADR 0014.
- [Deterministic edition candidates on newly linked releases](spikes/gm-design-1wd.1-unlinked-edition-candidates.md)
  records the DEFER on ADR 0014 section 6, the thin-query coverage loss, and the re-run on a
  wider time-split against the numeric bar ADR 0014's second 2026-09-25 amendment sets.
- [Identity history for concept D's ledger, without edition candidates](spikes/gm-design-loj9-strata-ledger.md)
  records the DEFER on a history-only Strata ledger. A replay of the identity jobs over real
  dumps predicts too little change after the first load. The entry also covers the transition
  table today's code allows, the work-level split in the catalogs' own links, and the draft
  admin route.
- [Concept D's ledger bar on real months](spikes/gm-design-6b8u-strata-ledger-months.md)
  records the GO on the history-only Strata ledger. The maintainer decided GO, and a
  second full-export proxy then passed its out-of-sample check and clears G1-G3 on 12
  months. The pre-registered proxy failed its bar and is not used.
- [The credit, master, release ladder and a strata route on Neo4j](spikes/gm-design-1h2l-strata-ladder.md)
  records the conditional GO: masterless and undated releases get their own lanes, and
  collector state is observed from Discogs only.
- [Genre and style lifecycles and taste projection](spikes/gm-design-4804-strata-atlas.md)
  records the GO on Strata concept B and the NO-GO on concept C as mocked up.
- [Concept A's strata renderer at catalog scale](spikes/gm-design-on0x-strata-renderer.md)
  records the maintainer's GO on a 3D WebGL renderer for concept A.
- [Non-Latin candidate recall with a realistic candidate pool](spikes/gm-design-e0b.1-nonlatin-identity.md)
  records the narrow, uneven GO, reported as exact artist and label aggregates against the bar.
- [Cover Art Archive coverage and identity fit](spikes/gm-design-1hm4-cover-art-archive-fit.md)
  records a NO-GO with the measurement blocked on access rights: no coverage or precision was
  measured. It keeps the planned sample, proposed thresholds, and what would unblock the run, and
  rests on the [acquisition and reuse boundaries](spikes/gm-design-epff-cover-art-archive-rights.md).
- [MusicBrainz tags onto the Discogs genre and style tree](spikes/mb-tag-mapping/README.md)
  records the GO for an offline, human-reviewed lookup, received from the MusicBrainz graph
  enricher with its harness, response captures, results and tests. It produced
  [`taxonomy/mb-tag-genre/`](../taxonomy/mb-tag-genre/README.md). The gate skips it.
- [Spotify coverage and identity fit](spikes/gm-design-ck64-spotify-fit.md) records the
  measurement as BLOCKED on access rights (NO-GO): nothing was measured. It keeps the proposed
  sample and thresholds and what would unblock a run, and rests on the
  [Spotify rights spike](spikes/gm-design-n66m-spotify-rights.md).
- [Last.fm acquisition and reuse boundaries](spikes/gm-design-0lwb-lastfm-rights.md)
  records the NO-GO (defer) on Last.fm data: noncommercial API terms, a 100 MB total cap, no
  sublicensing, and a proposed agreement that has not been sent.
- [Last.fm coverage and identity fit](spikes/gm-design-rjjo-lastfm-fit.md) records the
  measurement as blocked on those rights, with a NO-GO (defer): no request was made and
  nothing was measured. It keeps the sample design, the proposed thresholds, and what would
  unblock a run.
- [TheAudioDB acquisition and reuse boundaries](spikes/gm-design-7vqn-theaudiodb-rights.md)
  records the NO-GO on ingesting TheAudioDB content for serving or redistribution under the
  published terms, the image and text rights conflicts, and the open operator and provider
  questions.
- [TheAudioDB coverage and identity fit](spikes/gm-design-j57h-theaudiodb-fit.md)
  records the measurement as BLOCKED on access rights (verdict NO-GO, sample size zero), with the
  proposed thresholds, the unexecuted sample design, and what would unblock a run. It is not a
  coverage finding.
- [UPC-A and EAN-13 forms of one GTIN: measurement code](spikes/gm-design-ey3.1/README.md)
  documents the throwaway script and inputs behind the measurement in ADR 0011's second
  2026-09-25 amendment. It has no report of its own: the aggregate counts live in the ADR.

## Verification reports

- [Repowise defect-risk refresh — 2026-09-14](audits/repowise-defect-risk-2026-09-14.md)
  records the current exact-revision health, complexity, clone, dead-code, churn, coverage,
  hotspot, and current-HEAD risk evidence across the shared runtime, catalog API, and four consumers.
- [Shared-delivery rollout verification — 2026-09-14](audits/shared-delivery-rollout-2026-09-14.md)
  records the exact shared-runtime and four-consumer trees, immutable pins, validation and image
  gates, delivery-model boundaries, and fix-one-fix-all ownership guidance.
- [Organization-wide verification — 2026-09-13](audits/organization-wide-verification-2026-09-13.md)
  records the final sanitized 21-repository maintenance matrix and diagram audit.
  That matrix is sealed. Repositories added to the catalog afterwards are recorded, with their
  own reviewed revision, tree and basis, in
  [`verification/repository-additions-v1.json`](../verification/repository-additions-v1.json),
  which is validated against the catalog so every repository has reviewed evidence. The
  `postgres` repository (reviewed 2026-11-08) is the first such addition.
- [Controlled third targeted defect audit — 2026-09-14](audits/targeted-defect-audit-2026-09-14.md)
  records the pass: zero P2-or-higher root causes in the three frozen causal classes.
- [Bug-supply remediation effectiveness verdict — 2026-09-14](audits/portfolio-effectiveness-2026-09-14.md)
  records the close-portfolio disposition after every material-improvement threshold passed.
- [Code comment review — 2026-10-02](audits/code-comment-review-2026-10-02.md)
  records the recheck of executable maintenance comments and the accuracy corrections it made.
- [Performance roadmap — 2026-11-09](audits/performance-roadmap-2026-11-09.md)
  ranks the query performance audit's findings across repositories, with measured evidence, proposed route and load targets, and the open decisions.
