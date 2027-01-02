# Public repository catalog

[`repositories.json`](repositories.json) is the public, machine-readable map of GrooveMap's
22 repositories. 20 are public and the `infra` and `planning-archive` boundaries are
private. The catalog records what each repository is for, how repositories
relate, what they release, their destination visibility, and their current publication
state.

The catalog is intentionally not an infrastructure inventory. It excludes provider identifiers, access controls, team permissions, branch-rule identifiers, secret distribution, environment values, source-extraction paths, and unpublished planning state. Those values belong to private operational systems and must not be represented here, even as redacted placeholders.

[`repositories.schema.json`](repositories.schema.json) is the closed JSON Schema 2020-12 contract. `just catalog` validates the schema, the synthetic fixture, the canonical document, its exact repository set, relationship targets, sorting, and the public-field allowlist. It also fails when a repository count stated in the root [README](../README.md), [PUBLICATION.md](../PUBLICATION.md), or this file differs from the catalog, so the prose cannot drift when a repository is added or changes visibility.

`just catalog` also holds three things to what this repository contains:

- **Vocabulary consumers.** Each vendored vocabulary README under `taxonomy/` (for example [the media taxonomy](../taxonomy/media/README.md)) names the repositories that vendor it twice, in its vendoring rule and its promotion record, and the contract index in [`CHANGELOG.md`](../CHANGELOG.md) names them a third time. The three must agree. Every repository they name needs a `vendors-vocabulary-from` relationship to `design`, and `design` a `provides-vocabulary-to` relationship back. An edge of either kind that no README backs fails. Repositories that use a vocabulary only through a `python-libraries` package, such as the loaders and `catalog-api`, vendor nothing and get no edge.
- **Consumer pins.** [`taxonomy/consumers.json`](../taxonomy/consumers.json) records what each consumer's source records pin, and the promotion records are generated from it. Each pinned Design commit must be an ancestor of `HEAD` and hold exactly the pinned bytes, so a false commit or digest fails. This needs the full history, so a shallow clone fails. The check is offline: it cannot see what a consumer changed after the recorded date, or notice a commit swapped for another that holds the same bytes. `just vocab-consumers --checkouts <directory>` re-reads the consumers.
- **Design's own entry.** Its `languages` must list exactly the languages of the tracked files, mapped by extension in [`scripts/validation-policy.mjs`](../scripts/validation-policy.mjs). That table also lists the file types written in no language, such as images, lockfiles, and digest lists. A new file type that neither list covers fails until someone classifies it. Its `release_units` must name a unit for every `taxonomy/` family. The MusicBrainz tag lookup is the exception: while its `publishable` flag is false, the entry must call it a draft and must not list it as a release unit.

Publication status describes the observed repository state, not a request for an
infrastructure change. The canonical validator fixes the current 20-public/2-private set and
also rejects coordination edges between the two source-owned ingestion producers.

## Catalog ingestion lineage

The former `catalog-ingestion` repository is represented by two source-owned producers:
`discogs-ingestion` retains the renamed repository's history, while
`musicbrainz-ingestion` starts with a new repository and hive identity. Historical records
that name `catalog-ingestion` remain historical facts and are not bulk-rewritten. The
maintained decision and compatibility boundary are recorded in
[ADR 0005](../docs/adr/0005-source-owned-catalog-ingestion.md).

The current graph below is intentionally independent by source: each producer publishes to
its own consumers, while catalog-level services compose both source contracts. It does not
include the historical health-advisory edge preserved and superseded in ADR 0005.

```mermaid
flowchart LR
    DI[discogs-ingestion] --> DGE[discogs-graph-enricher]
    DI --> DSL[discogs-sql-loader]
    MI[musicbrainz-ingestion] --> MGE[musicbrainz-graph-enricher]
    MI --> MSL[musicbrainz-sql-loader]
    DI --> API[catalog-api]
    MI --> API
    DI --> CONSOLE[operations-console]
    MI --> CONSOLE
    DI --> TOOLKIT[operations-toolkit]
    MI --> TOOLKIT
```
