# Spike: setlist.fm coverage and identity fit

Status: **BLOCKED** on access rights. Nothing was measured. Verdict: **NO-GO**.  
Evidence date: 2026-11-30  
Spike: `gm-design-qozh`  
Epic: `gm-design-vlez`. Depends on:
[`gm-design-235o` (rights spike)](gm-design-235o-setlistfm-rights.md). Downstream:
`gm-design-6b1k` (ingestion decision)

The NO-GO comes from access rights. It is **not** a finding that setlist.fm has low
coverage, poor identity fit, or little incremental value. Those are unknown. It does not
count for or against them.

On 2026-11-30 the operator decided to record this measurement as blocked, with no API
use.

## Question

How much would setlist.fm add to GrooveMap in concert dates, venue locations, and songs
performed live? How precisely do its entities map to GrooveMap identities, how
ambiguous are those mappings, how fresh is the data, and what would acquiring it cost?

## Method

### What was done

I read the merged rights spike and records already in this repository: ADRs
[0001](../adr/0001-repository-ownership-boundary.md),
[0005](../adr/0005-source-owned-catalog-ingestion.md), and
[0009](../adr/0009-native-identity-and-provider-aliases.md), the
[identity vocabulary](../../taxonomy/identity/v1/identity-vocabulary.json), and the
[provider licensing review](../research/provider-licensing.md).

I made **no request of any kind** to setlist.fm: not to its API, website,
documentation, or any dump. I used no API key, including a public or test key. I made no
MusicBrainz request, read no catalog database, copied no provider data, created no
fixture, and contacted no one.

Every statement here about setlist.fm comes from the
[rights spike](gm-design-235o-setlistfm-rights.md), which dates its evidence
2026-11-30. I did not check it again against the provider.

### Why it is blocked

The rights spike returned **NO-GO**. For measurement specifically:

1. A reproducible stratified sample requires keeping provider responses, or at least
   record identifiers and versions, and deriving statistics from them. The published
   license allows only caching "for short periods", with no stated duration, and states
   no exception for research samples
   ([Storage, update, and deletion](gm-design-235o-setlistfm-rights.md#storage-update-and-deletion)).
2. It bars derivative works of the Content, which includes all API output. No permission
   is stated for aggregates or statistics, and a coverage table is both
   ([Redistribution and derived data](gm-design-235o-setlistfm-rights.md#redistribution-and-derived-data)).
   This record would also publish them.
3. API access needs a registered account, an application for a key, and acceptance of
   the Terms. Those are maintainer actions that have not been taken
   ([Access path and approval](gm-design-235o-setlistfm-rights.md#access-path-and-approval)).
4. Website retrieval is not a substitute, and no bulk download or dump is documented.
5. The spike's [second recommendation](gm-design-235o-setlistfm-rights.md#recommendation)
   is to record this measurement as blocked unless authorized access exists, and to ask
   for written research permission before sampling. The published terms do not clearly
   permit sampling even with a key.

A key, a non-commercial project, or a paid plan would not by itself remove items 1
and 2.

### Proposed decision thresholds

These were set with no provider observation, before any evaluation. **None has been
evaluated.** They are proposals for the maintainer. After authorization, fix them before
the first request, and do not change them after seeing results.

| # | Criterion | Proposed GO threshold |
| --- | --- | --- |
| T0 | Rights | Written permission covers the planned sampling. This is a gate: no request is made until it holds. Ingestion needs the wider agreement listed under [Recommendation](#recommendation). |
| T1 | Artist reach | At least 50% of sampled artists with a catalog sign of live activity (defined below) return at least one eligible setlist. Report all sampled artists too. |
| T2 | Artist mapping precision | Wilson 95% lower bound of at least 0.99 for pairs accepted on the provider's `mbid`. With no errors, this needs at least 381 reviewed pairs. |
| T3 | Venue mapping | For automatic venue links, the same 0.99 lower bound. Report the share of venues that can be linked. A GO needs at least 30% linkable through a mapping that is not a name or coordinate guess. Otherwise venues stay unlinked provider records. |
| T4 | Ambiguity | No more than 1% of artist pairs ambiguous or conflicting (several candidates, a merged or removed MBID, or disagreement with ADR 0009 evidence). |
| T5 | Duplicate events | After the deduplication rule below, no more than 2% of records are unresolved possible duplicates. A reviewed sample of at least 381 automatic groupings has a Wilson 95% lower bound of at least 0.99. |
| T6 | Incremental value | At least 50% of reviewed, distinct sampled performances are absent from the permitted baseline, and at least 50% of eligible setlists have at least one performed, non-tape song entry. |
| T7 | Field completeness | Report every field. A GO needs a usable date and a named venue with a city and country on at least 90% of eligible setlists. |
| T8 | Acquisition feasibility | A documented quota supports the delta strategy with at least 50% headroom, and a permitted way exists to learn of corrections, merges, and deletions. |

A coverage ingestion GO would need T0 to T8. Song-to-work or song-to-recording
precision has no threshold, because the source supplies no identifier to assert.

### Sample design (not run)

This design is a proposal. No frame was built, no seed was used to draw anything, and no
frame digest exists. It would be reproducible only after the inputs below are pinned and
the agreement permits keeping the sample record.

**Frame.** Use GrooveMap-side artists that have a MusicBrainz artist ID, from one pinned
MusicBrainz snapshot, using core (CC0) fields only. Do not build the frame from
setlist.fm. Record the snapshot identity, the query, the sorted frame's SHA-256, and the
code revision.

**Strata.** Use two axes, giving nine cells:

| Axis | Levels |
| --- | --- |
| Catalog size, a stand-in for prominence | Terciles of release-group count per artist in the pinned snapshot. Record the cut points. |
| Artist area | (a) United States, United Kingdom, Canada, Australia, Ireland, or New Zealand; (b) any other known country; (c) unknown or not mappable to a country. |

Record two further attributes and report them, without adding cells: artist type, and
whether the artist's life span has ended. "A catalog sign of live activity" in T1 means
a MusicBrainz core event relationship in the pinned snapshot. First confirm that the
snapshot and its license cover that relationship. If either is not confirmed, report T1
over all sampled artists only.

**Draw.** Within each cell, sort artists by
`SHA-256("gm-design-qozh-v1" || 0x00 || lowercase MBID)` and take the first 45, or the
whole cell if smaller. The planned size is **405 artists**. T2 needs 381 reviewed
pairs, and a sampled artist that returns nothing yields none, so 405 is enough for the
queried artists only if at least 381 (about 94%) return a result. Otherwise, extend
every cell down the same ordering by a rule fixed before the run, or report T2 as not
established. A lookup by MBID that returns the same MBID does not prove the mapping:
reviewers judge whether both records describe the same artist. Report `cover` and
`with` artist pairs separately. Artists with no result stay in the denominator. Never replace them. Report each cell, then an overall
figure weighted by the cell's share of the frame.

**Setlists.** Take at most five result pages per artist. If the responses report a
total, choose page 1 and up to four other pages by the same hash rule over
`MBID:page-number`. Report truncation. If no total is available, take the first five
pages and report the ordering bias. The endpoint, its parameters, and its ordering must
be confirmed from the documentation in the authorized run. An eligible setlist has an
event date no later than the run date and at least one song entry that is not marked
`tape`. Report empty, tape-only, and future-dated records separately.

**Review.** Two reviewers label mapping and grouping samples independently, then
resolve differences. Each pair is correct, wrong, ambiguous, or undecidable. Report raw
agreement. Count wrong, ambiguous, and undecidable pairs as not correct. Draw the
evidence only from sources the agreement and their own licenses permit.

**Measurements.**

| Measure | Definition |
| --- | --- |
| Artist reach | Sampled artists with at least one eligible setlist, per cell. A failed request is an error, not "no coverage". |
| Mapping precision | Correct pairs divided by reviewed pairs, with a Wilson 95% interval, by entity type. |
| Ambiguity | Artists and venues with zero, one, or several candidates; conflicting or stale identifiers. |
| Venue completeness | Presence of venue ID, city, state, country, and coordinates. Say whether coordinates are for the city or the venue. |
| Songs | Entries, `tape` entries, entries with `cover` or `with`, and empty or unnamed labels. Report medleys and snippets only under documented conventions. |
| Deduplication | Collapse versions by setlist `id` (`versionId` is not a new concert). Flag records sharing artist `mbid`, event date, and venue `id` as candidates, never automatic merges. Review splits across venue records or adjacent dates. |
| Incremental fields and edges | Reviewed distinct performances, venue facts, and performed-song entries absent from a pinned, permitted baseline. Record the baseline's identity. Absence from the baseline does not prove the claim is true. |
| Freshness | Distribution of the latest eligible event date per artist against the run date. After a 28-day interval that the agreement permits spanning with retained `id` and `versionId`: new, changed, and no-longer-returned records. Say which API query found each change. |

An MBID in a response is the thing being tested. Its presence is not evidence that the
mapping is correct. Counts of MusicBrainz "setlist.fm" URL relationships measure
MusicBrainz links, not setlist.fm coverage.

## Evidence

### Results

| Item | Result |
| --- | --- |
| Provider requests made by this spike | **0** |
| Sampling frame | Not built |
| Exact sample size | **0** artists, **0** setlists, **0** venues, **0** song entries (planned: 405 artists; not drawn) |
| Reviewed mapping pairs | **0** |
| Match precision | **Not measured.** No value or interval exists. This is not 0%. |
| Ambiguity | **Not measured** |
| Duplicate rate | **Not measured** |
| Incremental fields and edges | **Not measured.** The candidates below are schema categories, not counts. |
| Coverage, completeness, accuracy | **Not measured** |
| Freshness | **Not measured** |
| Thresholds T0 to T8 | T0 does not hold under the published terms. T1 to T8 were **not evaluated**; they neither pass nor fail. |

### What the rights spike establishes

These are documented properties of the interface, not observations of data. See its
[identity](gm-design-235o-setlistfm-rights.md#identity-mapping),
[song-label](gm-design-235o-setlistfm-rights.md#performed-song-labels), and
[deduplication](gm-design-235o-setlistfm-rights.md#event-deduplication) sections.

- An artist, including a `cover` or `with` artist, has a documented `mbid`. How it
  follows MusicBrainz merges is not stated.
- A venue has a provider `id` and `url`, but **no venue MBID**. It can have no city.
  City coordinates are usually the city centre, not the venue.
- A song has a `name` and no song, work, or recording ID. `tape: true` entries are not
  live performances.
- A setlist keeps its `id` across edits, and each version has a `versionId`. No
  cross-artist event ID is documented. `eventDate` has no time or time zone.
- Setlist search accepts `lastUpdated`. No deletion or merge feed, tombstone, or
  redirect is stated.
- List results are paginated; examples show 20 items per page, with no guaranteed size.
- No numeric rate limit, quota, or commercial price is stated.
- MusicBrainz defines "setlist.fm" URL relationship types for artists, places, and
  events. Their coverage, license category, and presence in GrooveMap ingestion were not
  checked.

"Not stated" means not found in the pages the rights spike read.

### Entity mappings

All rows are proposals for a future authorized design. None is validated or approved.

| setlist.fm entity | Possible GrooveMap target | Mapping rule and limit |
| --- | --- | --- |
| Artist, `cover`, `with` | `artist` catalog item | Use `mbid` to look up a current `musicbrainz` artist alias. Treat it as a provider assertion, apply ADR 0009 evidence and conflict rules, and mint nothing from a name. |
| Venue | None exists | Keep the provider ID separate. A MusicBrainz place relationship could give a mapping that does not come from setlist.fm. Name, city, or coordinates give candidates only. |
| City | None exists | The geo ID, country, and state describe a locality. They do not identify a venue, and GeoNames resolution is not promised. |
| Setlist | None exists | A provider record about one artist's performance, identified by `id` and versioned by `versionId`. It is not a verified concert. |
| Concert or festival | None exists | No source ID. Grouping setlists is an inference that needs its own evidence and review. |
| Tour | None exists | A name label only. |
| Song entry | None exists | Keep the performed-song label and its position. Do not turn it, or `cover`, into a work or recording identity. |
| User | Excluded | Do not acquire user endpoints or fields. |

### Provenance

Any permitted record would need: provider and entity type; provider ID, and `versionId`
for setlists; the provider's attribution `url`; retrieval time, access path, and request
parameters; the agreement version that permits the use and its retention deadline;
whether each value or link was provider-asserted, user-asserted, or inferred (ADR 0009's
`catalog`, `user`, and `inference` sources apply to aliases); and, for an inference, its
rule version, evidence, and confidence. Attribution must follow the
[rights spike's terms](gm-design-235o-setlistfm-rights.md#attribution). Keeping these
fields is itself subject to the retention limit.

### Missing identity and schema prerequisites

- The version 1 [identity vocabulary](../../taxonomy/identity/v1/identity-vocabulary.json)
  has no `setlistfm` provider. Its provider vocabulary is closed.
- Its entity kinds have no venue, locality, concert, performance, setlist, tour, work,
  or recording. ADR 0009 leaves recordings and works undecided. A MusicBrainz or ISRC
  alias does not supply a missing native kind.
- There is no model for an ordered performed-song entry, with its `tape`, cover, and
  guest-artist qualifiers, or for event grouping that can be reviewed and reversed.
- There is no defined handling in this design for provider-driven expiry, deletion, or
  purge of cached facts. ADR 0009 alias validity intervals keep history, which the
  retention limit may not allow for these provider values.
- ADR 0005's entity list for MusicBrainz events (artists, labels, release groups, and
  releases) includes no event, place, work, or recording stream. Any MusicBrainz
  baseline or venue mapping needs a separate acquisition check. I did not inspect
  current source or schema repositories.

These are gaps, not approval to change them.

### Resource estimates

These are planning figures from the proposed design, not measurements.

| Resource | Estimate | Basis and limit |
| --- | --- | --- |
| Setlist requests, first pass | At least 405, at most 2,025 | 405 artists, one to five pages each. Excludes retries, review lookups, and any extension of the draw, which T2 is likely to need if reach is below 94%. |
| Freshness pass | Not estimated | The delta query's scope and paging must be confirmed. Repeating the bounded pages would add up to 2,025 requests and would not detect every deletion. |
| Elapsed acquisition time | Unknown | No rate limit or quota is documented. The three-second interval in the Terms is for transactional pages and servers, not an API quota. |
| Artist review | About 20 reviewer-hours | **Assumption:** 381 pairs, two reviewers, 1.5 minutes each (19.05 hours), before disagreement resolution. |
| Venue, grouping, and baseline review | Not estimated | Depends on unknown record counts. |
| Storage, compute, delta volume, production capacity | Unknown | No response sizes or record counts were observed. |
| Price | Unknown | No commercial price or agreement text was found. |

### Failures and selection limitations

- **Failure:** the measurement did not run. The bead's sample, precision, ambiguity,
  incremental-value, and freshness results are missing. This record satisfies the
  blocked-measurement path, not a measured one.
- No request failed, because none was made.
- The rights evidence has its own limit: its author retrieved the Terms with `curl`
  before reading the retrieval clause, and did not read the guidelines, FAQ, privacy
  policy, or API application page
  ([Method](gm-design-235o-setlistfm-rights.md#method)).
- An MBID frame cannot find setlist.fm artists, venues, or events that the catalog does
  not reach. It cannot measure what share of setlist.fm GrooveMap would cover.
- Release-group count is a weak stand-in for touring or popularity. Artist area is not
  where the artist performs, and the three area levels are coarse.
- Volunteer-edited sources may favour some regions, genres, eras, and popular artists.
  Size of that bias here is unknown.
- The page cap under-samples long histories, so within-artist totals would be partial.
- MusicBrainz is not independent evidence for an MBID or relationship that a
  contributor may have copied from the other source. Review needs to record this.

## Verdict

**NO-GO.** The coverage and identity-fit measurement is **BLOCKED on access rights**.
There is no sample and no coverage evidence. This record cannot support a claim of
incremental value, match precision, ambiguity, or freshness, in either direction.

## Recommendation

1. For `gm-design-6b1k`: treat coverage, identity fit, incremental value, and
   operational feasibility as **unmeasured**. The rights spike alone is enough to keep
   ingestion NO-GO. Do not cite this record as measured support.
2. Make no setlist.fm request and add no producer, schema, alias provider, stored field,
   fixture, or endpoint. Do not scrape or substitute invented data.
3. **Permitted acquisition and delta strategy today: none.** If an agreement is
   obtained, the candidate path is the REST API under the licensee's own key, bounded
   requests, then `lastUpdated` queries with `id` and `versionId` reconciliation. That
   path is incomplete until the provider also gives a quota and a way to learn of
   deletions and merges.
4. To unblock **measurement**, the maintainer would need to take these steps. This
   record approves none of them.
   - Decide whether to approach setlist.fm, and who may speak and commit for GrooveMap.
   - Obtain written research permission, or a licence, that expressly covers: this
     sampling; what may be retained (responses, IDs, `versionId`, review labels), where,
     for how long, and in which backups and logs; the purge duty; deriving and
     **publishing** aggregate statistics in this public repository; identity matching
     against MusicBrainz and GrooveMap identities; human review; the request volume,
     rate, and a repeat pass at least 28 days later; and how the competing-product and
     commercial-use clauses apply.
   - After that, accept the applicable terms and obtain the project's own key. Keep it
     out of the repository and do not share it.
5. To unblock **ingestion**, measurement permission is not enough. A written agreement
   must cover at least the items in the rights spike's
   [third recommendation](gm-design-235o-setlistfm-rights.md#recommendation), including
   persistent storage, derived data, redistribution through GrooveMap's API, MCP server,
   and self-hosted deployments, and correction and deletion duties.
6. Once measurement is permitted, open a new bounded measurement task. Fit the design
   above to the written limits, review the live documentation and thresholds, pin the
   frame, and only then make requests. If the agreement does not permit keeping what
   reproducibility needs, report that limit rather than keeping it anyway.

### Repository ownership

Under ADR 0001, `design` owns this record and any future architecture decision or shared
vocabulary. Nothing else changes now. If the epic is replanned after a full GO,
ownership would need confirmation along these lines: a source-owned ingestion repository
for acquisition and contracts (ADR 0005, not to be created now); `database-schema` for
persistence; `python-libraries` for shared identity handling; `catalog-api` for any
public API and attribution output; and `deployment` for composition and per-operator
configuration. Owners for event grouping, expiry and purge, and MCP or graph exposure
are open. A live-only, non-retaining display would be a different product from ingestion
and is not approved by either spike.

### Open operator questions

The rights spike's
[open operator questions](gm-design-235o-setlistfm-rights.md#open-operator-questions)
remain open. This record adds: are the proposed thresholds and the 405-artist design
acceptable, subject to what a written permission allows?
