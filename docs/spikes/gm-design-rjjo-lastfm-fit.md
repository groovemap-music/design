# Spike: Last.fm coverage and identity fit

- Bead: gm-design-rjjo
- Depends on: [Last.fm acquisition and reuse boundaries](gm-design-0lwb-lastfm-rights.md)
  (gm-design-0lwb, merged; NO-GO). "The rights spike" below.
- Status: **BLOCKED on access rights. Nothing was measured.** The maintainer decided on
  2026-11-30 to record the measurement as blocked and to make no API use.
- This is not a finding that Last.fm covers little or matches badly. Coverage, precision and
  value are **unknown**.

## Question

What would Last.fm add to GrooveMap's catalog in community tags, similar artists, similar
tracks and audience popularity? How reliably could its entities be matched to GrooveMap's
identity, and what would acquiring and refreshing that data cost?

## Method

### What was done

A desk record. The inputs were the rights spike and records already in this repository:
[ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
[ADR 0009](../adr/0009-native-identity-and-provider-aliases.md), the
[identity vocabulary](../../taxonomy/identity/README.md),
[ADR 0020](../adr/0020-mb-tag-genre-lookup.md),
[provider licensing](../research/provider-licensing.md), and the
[name-embedding identity spike](gm-design-chw.3-identity-name-embeddings.md).

No request of any kind was made to Last.fm for this bead: no API method, website page, dump
or third-party copy of its data. No key was created or used, including a published or test
key. Nobody was contacted. No catalog dump was downloaded, no database was read or written,
and no product code or fixture was added. Every statement here about Last.fm comes from the
rights spike and is only as current as its retrieval date, 2026-12-01 UTC. Its sources were
not read again.

### Why it is blocked

The rights spike's verdict is **NO-GO (defer)**. A bounded sample does not avoid it:

- Its recommendation is to add no API key, client, cache or fixture containing Last.fm data,
  and not to scrape or mirror as a substitute.
- Last.fm asks anyone planning to use the API "for commercial or research/academic purposes"
  to write to `partners@last.fm` "prior to use". This measurement is research toward a
  product that may be commercial. Nobody is authorized to write, and nobody has.
- The data is licensed "solely for non-commercial purposes" (API terms 3.1). The rights spike
  found that no GrooveMap use can be assumed to be noncommercial, and a commercial use needs
  an agreement first (3.2).
- A key requires a registered user (2.2). What is shown or accepted when an API account is
  created was not read.
- A sample under the 100 MB total cap (4.3.4) would answer the size limit only. It would not
  establish the purpose, evaluation or derived-result rights above. Whether match tables and
  other derived data count as Last.fm Data is unknown, and the rights spike treats them as
  covered.
- The Million Song Dataset's Last.fm dataset is "Research only, strictly non-commercial" and
  its sample record dates from 2011, so it is not a substitute.

### What would unblock it

All of these, in order:

1. **Maintainer decision** to pursue Last.fm, which replaces the 2026-11-30 decision, and to
   authorize contact with `partners@last.fm`. The maintainer also names the legal entity.
2. **Written permission from Last.fm that covers this evaluation**, stated separately from
   production use (item 2 of the rights spike's
   [proposed agreement](gm-design-0lwb-lastfm-rights.md#proposed-agreement-not-sent), which
   has not been sent). It has to cover at least:
   - research or evaluation toward a commercial product;
   - the methods in the request plan below, with request and concurrency limits;
   - a storage allowance and retention period for raw responses, the match table, human
     adjudication and backups;
   - publishing aggregate results in this public repository, and whether they survive
     termination or deletion;
   - comparing and blending Last.fm tags and similarity with other sources, including any
     model-assisted step, if one is wanted.
3. **Maintainer acceptance** of that permission and the account terms, with legal review of
   what the rights spike leaves unknown, and a named holder of the key.

An API key, a reply that does not grant these rights, or silence does not unblock it.
Permission to evaluate would allow only the measurement. A production GO still needs the
signed terms and the bounded engineering decision the rights spike describes.

### Proposed decision thresholds

These are stated before any evaluation. No Last.fm result existed when they were written.
They are proposals: a maintainer may change them before the first request, with the change
dated here, but not after any result is seen. Intervals are 95% Wilson score intervals.
"Matched" means an accepted match under the rules in
[matching procedure](#matching-procedure).

| Gate | Measure | Proposed pass condition |
| --- | --- | --- |
| G0 rights | Written permission above | In hand and accepted before any request. |
| T1 resolution | Artist seeds with a correct match, weighted to the frame | At least 60%. Report every cell. |
| T2 precision | Correct accepted matches over all adjudicated accepted matches, per entity kind | Pooled lower bound at least 0.97. A cell enables automatic matching only if its lower bound is at least 0.90 (with 100 adjudicated, 96 correct; 95 fails). |
| T3 ambiguity | Seeds whose candidate cannot be tied to one frame entity, over seeds with any candidate | At most 5% of artists, and no ambiguous case accepted automatically. |
| T4 tags | Matched artists gaining at least 3 normalized tags absent from the baseline | At least 30% of matched artists, and at least 80% of an adjudicated sample of new tags relevant. |
| T5 similarity | Matched seeds with at least 5 neighbours resolving to catalog entities; resolved edges absent from the baseline's top 20 | At least 50% of seeds and at least 30% of edges. Neighbour resolution meets T2, and at least 70% of adjudicated new edges are relevant. Judge artists and tracks separately. |
| T6 popularity | Matched seeds with a nonzero listener count | At least 70%, also reported for the lowest popularity band. This shows availability, not usefulness; usefulness needs its own product measure. |
| T7 freshness | Retention and refresh permitted by the agreement and observed cache headers, against the planned request rate | The intended population can be refreshed within the permitted retention period. |
| T8 resources | Measured bytes per entity and requests per refresh, projected to the intended population | Fits the agreed storage and rate allowances, with backups and replicas counted as the agreement says. |

A measurement GO would need G0, T1, T2, T3, T7, T8 and at least one of T4, T5 or T6. A
signal that fails its gate is excluded from any later scope.

### Reproducible stratified sample design

**The sample has not been drawn. The sample size achieved is 0 seeds, with 0 requests.** The
design is fixed here so a later run cannot choose seeds after seeing results.

**Frame.** Public CC0 core dumps only, with no GrooveMap user or production data. Start from
the snapshots the name-embedding spike used: Discogs `20260901` and MusicBrainz
`20260923-001002`. Their continued availability was not checked. If either is gone, pin a
replacement and record its identifier and SHA-256 here before drawing. Use only core fields;
MusicBrainz supplementary data, tags included, is not part of the frame.

**Selection.** Within each cell, order eligible entities by the hex SHA-256 of
`lastfm-fit-v1|<kind>|<native source id>` (UTF-8) and take the first 100. If a cell has
fewer, take all and report the shortfall without refilling from another cell. Weight
estimates for the whole frame by cell population, and publish each cell's population and
count.

**Artists, from the Discogs dump: 12 cells, planned 1,200 seeds.**

| Stratum | Values |
| --- | --- |
| MusicBrainz link | A MusicBrainz artist carries a Discogs URL relation to this artist; none does. |
| Name script | Latin only; any letter outside Latin script. Names with no letters are excluded and counted. |
| Catalog presence | Distinct releases in the pinned dump that credit the artist as a release artist: 1; 2 to 9; 10 or more. Artists with none are excluded and counted. |

**Tracks, from MusicBrainz core recordings: 6 cells, planned 600 seeds.** Strata are title
script (as above) by the number of releases carrying the recording: 1; 2 to 4; 5 or more.
This frame covers MusicBrainz recordings only. Tracks found only in Discogs track lists are
outside it, which is a selection limitation.

**Total planned: 1,800 seeds.** Report as slices, not strata: artist names shared by more
than one frame entity after Unicode NFKC normalization, case folding and removal of the
Discogs numeric disambiguation suffix; MusicBrainz artist type; and for tracks, titles shared
by the same credited artist across recordings.

Albums are not sampled. The signals this bead names are tags, similar artists and tracks,
and audience popularity, and artist-level and track-level sampling does not measure
album-level coverage.

### Request plan

The methods are those whose documentation pages the rights spike lists. This record does not
state their parameters or response schemas, because the rights spike did not record them.
Nor does it say which method returns listener or play counts. The plan expects artist counts
from `artist.getInfo`; confirm that against the documentation, once permitted, before the
first request.

| Seeds | Methods | Primary calls |
| --- | --- | ---: |
| 1,200 artists | `artist.getInfo`, `artist.getSimilar`, `artist.getTopTags` | 3,600 |
| 600 tracks | `track.getSimilar` | 600 |
| **Total** | | **4,200** |

Track tags and track popularity are not in this plan: the rights spike lists no
documentation page it read for a method that would return them. Add one only after its
documentation and the permission are checked. Retries, pagination and lookup attempts under
a second spelling or identifier add calls; report them separately. Do not store biography
text, images or user data, and call no user method.

### Matching procedure

For each seed, record the query sent, the candidates returned and one outcome: accepted,
ambiguous, rejected, not found or failed.

- Accept automatically only on an identifier that ties the response to the seed, such as a
  MusicBrainz id equal to the seed's own or reached through its pinned Discogs URL relation.
  Whether responses carry such an id reliably, and whether it is correct, is part of the
  measurement.
- A name match alone is never accepted automatically. It is a candidate.
- A person adjudicates every accepted match and every name-only candidate as correct, wrong
  or undeterminable, from the permitted response and the frame's CC0 data. A second person
  independently judges a hash-selected 10%; report agreement. Undeterminable counts as not
  correct in T2 and as ambiguous in T3.
- Report name-only precision separately from identifier-based precision.
- Count errors, timeouts, rate-limit errors (29), suspended-key errors (26) and empty results
  separately. A failed call is not "no coverage". Stop on error 26. Never rotate keys or
  addresses.

### Incremental baseline

Pin each baseline's revision before the first request.

| Signal | Compare against | Count as incremental |
| --- | --- | --- |
| Artist tags | Discogs genres and styles on the artist's releases, plus the [`mb-tag-genre/v1`](../adr/0020-mb-tag-genre-lookup.md) tree paths of any MusicBrainz tags GrooveMap may use for that artist | Normalized strings absent from both. Report raw new strings and the adjudicated, deduplicated subset separately. `mb-tag-genre/v1` was reviewed for MusicBrainz tags and does not transfer to Last.fm tags. |
| Similar artists | The similar-artist output GrooveMap serves at the pinned revision | Edges whose two ends resolve to catalog entities and that are absent from the baseline's top 20. Also report unresolved neighbours and seeds with no baseline output. |
| Similar tracks | No track-similarity baseline was identified in the records read | Resolved edges, reported as unbaselined. Resolve neighbours against the pinned CC0 recording frame. |
| Popularity | No listener-count baseline was identified in the records read | Nonzero availability by cell. Do not read a count as incremental value on its own. |

[ListenBrainz](../research/provider-licensing.md) publishes a CC0 listening dataset. It is a
comparison a maintainer could add before the run; it was not evaluated here.

## Evidence

### Measured results

| Required measure | Result |
| --- | --- |
| Seeds drawn | 0 (planned 1,200 artists and 600 tracks) |
| Seeds queried; API requests | 0; 0 |
| Resolution coverage, per cell and weighted | Not measured |
| Match precision | Not measured; no denominator |
| Ambiguity | Not measured |
| Incremental tags and other fields | Not measured |
| Incremental similar-artist and similar-track edges | Not measured |
| Popularity availability | Not measured |
| Freshness, cache headers, data age | Not measured |
| Response bytes, latency, error rate | Not measured |
| Gates T1 to T8 | Not evaluated. G0 is not met. |

The acceptance criteria ask for a sample and its results. This record supplies the
reproducible design and the exact sample size, zero. It does not supply results, and no
other data stands in for them. No call was attempted, so there are no call failures. The one
failure is gate G0.

Figures elsewhere in this repository about MusicBrainz to Discogs links, including those in
the name-embedding spike, say nothing about Last.fm coverage or match precision.

### What is known from the rights spike alone

These are readings of published terms and documentation, not observations of data.

| Topic | Known | Not known |
| --- | --- | --- |
| Signals offered | The rights spike lists top tags, similar artists and tracks with `match` scores, listener and play counts, and charts. | How many entities have them, their quality, and what `match` means. |
| Identifiers | Its catalog metadata class includes artist, album and track names, MusicBrainz ids and Last.fm URLs. An MBID in a response does not make the response CC0. | How often ids are present, correct or current, per method; which identifier is stable. |
| Access | The documented API is the only route the terms permit. It needs a key and a registered user. The read methods checked say they need no user authentication. | What account creation shows or requires. |
| Bulk and delta | No dump, feed or bulk product appears in the pages read. | Whether one is available by agreement; any change or deletion feed. |
| Rate | No numeric limit is published. The introduction warns that "several calls per second", continuously, may bring suspension. | The actual quota. |
| Caching | Caching must follow response HTTP headers (4.3.4). No fixed refresh interval or maximum age was found. | The header values. |
| Storage | 100 MB total without prior written consent. | How derived data, indexes, replicas and backups count; response sizes. |
| Termination | All Last.fm Data must be deleted as soon as reasonably possible (9.3). | Whether derived data or published aggregates survive. |

### Freshness

Not measured. The permitted run would record, per response, the retrieval time and the cache
headers, and report their distribution by method. Measuring change over time means
re-requesting a hash-selected subset after 7 and 28 days, only if the permission and cache
headers allow it; those calls add to the 4,200. Last.fm data age at retrieval is unknown
unless a response states it.

### Resource estimates

These are arithmetic on the design and on stated assumptions. None is a measurement.

| Quantity | Estimate | Basis and limit |
| --- | --- | --- |
| Sample primary calls | 4,200 | Request plan; excludes retries, pagination, second lookups and freshness re-requests. |
| Sample duration at 1 request per second | 70 minutes of requests | The rate is a self-imposed assumption, not a Last.fm quota. |
| Sample response bytes | Unknown | For all 4,200 primary responses to total 100 MB (taken as 100,000,000 bytes), they would have to average about 23.8 kB. This is a ceiling, not a size estimate, and ignores every other stored copy. |
| One pass over 10,203,002 Discogs artists | 30,609,006 calls; about 354 days at 1 request per second | The artist count is what the name-embedding spike scanned in the `20260901` dump. Three calls per artist; same assumed rate; tracks excluded. |
| The 100 MB cap spread over those artists | About 9.8 bytes per artist | Arithmetic only. It is less than one 16-byte UUID, so persisting signals for every one of these artists does not fit under the cap. It says nothing about how many artists Last.fm covers. |
| Human adjudication effort | Unknown | Depends on how many candidates are returned. |
| Engineering, storage and fee cost | Unknown | No response sizes, agreement or price. |

### Entity mappings

No mapping is established. These are the candidates a permitted run would test against
[ADR 0009](../adr/0009-native-identity-and-provider-aliases.md).

| Last.fm concept | GrooveMap target | Fit today |
| --- | --- | --- |
| Artist | `artist` catalog item | Kind exists. Resolve through an existing `musicbrainz` or `discogs` alias. A name alone is not identity. |
| Album | `release` or `master` catalog item | Unknown grain: nothing read says whether an album means one edition or a grouping. Assert no mapping. |
| Track | None | ADR 0009 does not decide recordings or works as native kinds. `isrc` is an alias provider, but there is no recording kind for it to identify. |
| Tag | None | Not a catalog entity. It would be provider-scoped evidence on an entity. |
| Similar artist or track, with `match` | None | A directed, scored provider assertion, not a catalog relationship or identity evidence. Symmetry and score meaning are unknown. |
| Listener and play counts | None | Time-stamped provider statistics, not entity attributes. |
| User, history, library | Excluded | Personal data; NO-GO in the rights spike. |

### Missing identity and schema prerequisites

None of this is approved or filed. It is what a later GO would have to decide.

- `lastfm` is not in the closed
  [provider vocabulary](../../taxonomy/identity/v1/identity-vocabulary.json). Adding it is a
  vocabulary change and re-vendoring, and an alias needs a stable external id, which is
  unknown. A name or URL must not be assumed stable.
- An alias row holding a Last.fm identifier is itself likely Last.fm Data, so it needs the
  same deletion path. A MusicBrainz id taken from a Last.fm response must not be written as a
  `musicbrainz` alias with source `catalog`: that alias would carry Last.fm provenance under
  another provider's name. A matcher's proposal is `inference`, which ADR 0009 treats as
  evidence, never an assertion.
- Track signals need a recording kind and its relation to artifacts, which needs its own
  decision.
- Tags, scored edges and counts need a separate, deletable, provider-scoped store, kept out of
  CC0 catalog fields, the graph's catalog relationships, exports and public responses unless
  the agreement allows them. That includes caches, embeddings, backups and anything derived.
- Capacity accounting against the agreed allowance, and expiry driven by cache headers.
- An attribution and link surface for each place the data would show.

### Provenance

A permitted run would keep, with every stored value: provider, method, request parameters,
the pinned seed source id and dump digest, retrieval time, response cache headers and expiry,
a response digest, the identifier path that produced the match, match status and adjudicator,
the terms reading and the agreement it was acquired under, and a deletion state. Every
derived value would name its Last.fm inputs so deletion can reach it. No such record exists,
because nothing was acquired.

### Acquisition and delta strategy

**Permitted today: none.** There is no initial load and no delta.

Under a future agreement, use only what it names: a bulk export if one is offered, otherwise
the documented API methods, with an identifiable `User-Agent`, the agreed rate and
concurrency, and no calls on page load. The rights spike found no change feed, so do not
assume one: without it, a delta means re-requesting entities as their cache headers and the
agreed refresh period require, and no deletion or correction can be assumed to reach
GrooveMap by itself. Website scraping and third-party copies stay excluded.

### Repository ownership

| Concern | Owner |
| --- | --- |
| This record, the identity vocabulary and any decision record | `design` |
| A Last.fm acquisition producer, if ever approved | A source-owned repository following [ADR 0005](../adr/0005-source-owned-catalog-ingestion.md), not an extension of another source's. This spike does not approve or provision it. |
| Persistence schema and deletable store | `database-schema` |
| Vendored vocabulary and shared identity helper | `python-libraries` |
| Matching against catalog identity, comparison with served recommendations, and any API exposure | `catalog-api` |
| Display, attribution and links | The consuming surface's repository |
| Contact with Last.fm and acceptance of terms | The maintainer |

No repository outside `design` changes because of this spike.

### Selection limitations

- Nothing was selected or observed, so no result generalizes to anything.
- The planned frame rests on Discogs and MusicBrainz, so it cannot show entities only Last.fm
  knows.
- Equal allocation over-represents small cells; frame-wide figures need the cell weights.
- Catalog presence counts releases. It is not listener popularity, so it cannot show how
  coverage varies with audience size independently of catalog size.
- Excluded: albums, labels, users, track tags and track popularity, images and text,
  Discogs-only tracks, artists with no release-artist credit, and names with no letters.
- Seeds with a MusicBrainz link are expected to be easier to match than seeds without one.
  That is a hypothesis, so identifier and name-only results must stay separate.
- A cell of 100 supports only wide per-cell intervals, and fewer matches widen them.

## Verdict

**NO-GO (defer): blocked on access rights, not measured.**

Gate G0 is not met, so no value, coverage or feasibility gate was evaluated. The verdict
rests only on the missing rights established by the rights spike. It must not be cited as
evidence that Last.fm lacks coverage, matches poorly or adds nothing.

## Recommendation

1. Defer Last.fm, as the rights spike recommends. Add no key, client, connector, schema,
   cache or fixture containing Last.fm data, and file no implementation work.
2. The follow-on Last.fm ingestion decision has a rights finding and no value measurement. It
   should record both facts, and should not infer value in either direction.
3. Revisit only through [what would unblock it](#what-would-unblock-it). Then run the design
   above unchanged, or date any amendment before the first request, and record the results
   against the thresholds, including failures and unfilled cells.
