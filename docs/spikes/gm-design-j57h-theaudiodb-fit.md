# Spike: TheAudioDB coverage and identity fit

- Bead: gm-design-j57h (child of epic gm-design-zw2d, "Evaluate TheAudioDB as a GrooveMap data
  provider")
- Status: **BLOCKED on access rights. Nothing was measured.** Sample size: **0**.
- Blocking record: [TheAudioDB acquisition and reuse boundaries](gm-design-7vqn-theaudiodb-rights.md)
  (gm-design-7vqn, NO-GO; provider pages retrieved 2026-12-01 UTC, 2026-11-30 US Pacific).
- Operator decision, 2026-11-30, as relayed by the dispatcher: record this measurement as blocked
  and make no API use.
- Next consumer: gm-design-k1gf (ingestion go/no-go).

## Question

What would TheAudioDB add to GrooveMap in biographies, artist metadata, and artist and
release-group artwork? How precisely could its records be joined to GrooveMap identity, how
fresh would they be, and what would acquiring them cost?

None of these has a measured answer. This record holds the protocol and the thresholds for a
later run, the blocker, the actions that would lift it, and what the rights spike alone
establishes.

## Method

### What this bead did

It read repository documents only: the rights spike,
[ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
[ADR 0009](../adr/0009-native-identity-and-provider-aliases.md),
[ADR 0014](../adr/0014-cross-catalog-edition-candidates.md), the
[identity vocabulary](../../taxonomy/identity/README.md), and
[provider licensing research](../research/provider-licensing.md).

It made no request to TheAudioDB, its APIs, its image host, any dump, or its website, and used
no key, including the published test key. It took no sample, queried no GrooveMap or
MusicBrainz data, and made no write to a data store. Every statement about TheAudioDB here comes
from the rights spike and carries that spike's retrieval date and limits. It was not re-checked.

### Proposed decision thresholds

These are proposals, stated before any evaluation. No provider data has been seen. They are not
ratified; gm-design-k1gf or the operator may change them, but only before a run starts. A later
GO on fit needs the rights gate and every other gate. It would still not grant any use that the
permission does not name.

| Gate | Measure | Proposed threshold |
| --- | --- | --- |
| G0 rights | Operator approval to measure, and the access in "What would unblock it" | Required before any request |
| G1 match precision | Audited ID-keyed matches that name the same entity, per entity class | At least 98% correct on 200 audited hits, reported with its 95% Wilson interval |
| G2 ambiguity | MBID lookups returning more than one record, or one record carrying a conflicting external ID | At most 1% per entity class |
| G3 incremental value | Sampled entities gaining at least one **usable** field the baseline lacks, population-weighted | At least 20% for artists or for release groups |
| G4 usable rights | A field counts toward G3 only if the permission and its own licence information allow GrooveMap to serve it | No exceptions; unclear counts as zero |
| G5 freshness | Changes and removals can be found within the permitted or proposed refresh interval (proposed: 30 days) | A full refresh of held records uses at most 25% of the interval's request budget |

G1 is evaluated for each entity class. With 200 audited matches, 196 correct gives a Wilson
interval of 94.97% to 99.22% and passes; 195 correct (97.5%) fails.

G3 passes per entity class, so artwork or text can fail for one class and pass for the other.
Raw field presence is reported beside the usable figure and never replaces it.

### Sample design (not executed)

- **Frame.** MusicBrainz artists and release groups from one pinned MusicBrainz core export. The
  run records the export identifier, its checksum, and each stratum's population size.
- **Selection.** Within each stratum, order entities by `SHA-256(seed || ":" || mbid)` as
  lowercase hex, with the seed `gm-design-j57h/v1`, and take the first 100. The hash input is the
  UTF-8 concatenation of the seed, a colon, and the lowercase hyphenated MBID. If a stratum has
  fewer than 100 entities, take them all and report the shortfall. Failed lookups are not
  replaced.
- **Artist strata (6, 600 artists).** Name script (Latin-only, or containing any non-Latin
  letter; names with no letters count as Latin-only) by the number of distinct release groups
  whose artist credit includes the artist (0 to 1, 2 to 9, 10 or more).
- **Release-group strata (6, 600 release groups).** Primary type (Album, or any other or none) by
  first release year (before 1990, 1990 to 2009, 2010 onward). Release groups with no first
  release year are excluded, and their count is reported.
- **Planned size.** 1,200 entities, one MusicBrainz-ID lookup each. **Achieved size: 0.**
- **Reporting.** Per stratum and weighted by stratum population, with 95% Wilson intervals. At a
  50% result the half-width is about 9.6 points for one stratum of 100 and about 4.0 points for
  an unweighted 600; a population-weighted interval can be wider. Rare strata are not read as catalog estimates.
- **Recordings and labels** are outside the sample. See "Entity mappings".

### Measures (not executed)

| Measure | Definition |
| --- | --- |
| Hit rate | Sampled entities for which the MBID lookup returns a record. Errors, throttles, and empty results are counted separately. |
| Match precision | 200 hits per entity class, selected by the same hash order, audited against names, dates, type, discography or artist credit, and external IDs. A returned MBID that merely echoes the request is not evidence of a correct match. Fewer than 200 hits means auditing all of them and reporting G1 as inconclusive. |
| Ambiguity | The G2 numerator, plus external IDs shared by two sampled records and records disagreeing with a GrooveMap `discogs` or `wikidata` alias. |
| Name fallback | Only for misses, and only if the permission and the then-current official documentation support a name lookup: candidates per query, zero, one, or several, and audited precision of the single candidates. It never counts toward G1 or G3. |
| Incremental fields | Per field and per language: absent from the baseline, present in both and equal, present in both and conflicting, absent from the provider. Placeholder and empty values count as absent. |
| Incremental edges | Entity relationships and external-ID links the response asserts that the baseline lacks, for example artist to release group or entity to another provider's ID. An artwork URL is a field, not an edge. |
| Artwork | Presence per artwork type from the returned JSON only. No image is downloaded, so URL reachability, dimensions, and quality stay unmeasured. |
| Freshness | A second pass over the same sample at least 30 days later: records changed, fields changed, records removed. The first pass alone measures no freshness. |

The **baseline** is what GrooveMap already holds or is already cleared to serve for the same
entity, read from pinned `database-schema` and `catalog-api` revisions that the run records.
This bead did not inventory it. Content GrooveMap may hold but may not serve is reported
separately.

The run stays within the bounds in the rights spike's recommendation 3: official JSON endpoints
only, well below the tier's rate limit, no website scraping, no image downloads, raw responses
kept out of Git and deleted when it ends, aggregate counts only in the published record, and the
key kept out of URLs in logs, traces, and committed files. It sends catalog identifiers or
names, never GrooveMap user data.

## Evidence

### Results

| Required result | Value |
| --- | --- |
| Exact sample size | **0** of 1,200 planned |
| Provider requests made | 0 |
| Hit rate | Not measured |
| Match precision | Not measured |
| Ambiguity | Not measured |
| Incremental fields | Not measured |
| Incremental edges | Not measured |
| Freshness | Not measured |
| Resource use | None observed; the estimates below are arithmetic |

These are not zero-coverage results. The absence of a measurement says nothing about whether
TheAudioDB's coverage, accuracy, or freshness is good or poor. No sample, fixture, or example
record was constructed to stand in for one.

### Why it is blocked

1. This bead permits bounded samples only after the acquisition-rights spike. That spike is
   **NO-GO** for ingesting TheAudioDB content for serving or redistribution on the published
   terms, with or without an ordinary subscription.
2. Its verdict neither approves nor prohibits a development-only measurement. It leaves that to
   operator decision 1: whether the published free test key may be used for a bounded,
   non-published measurement. T, the provider's terms of use, permits free lookups for
   development projects, but using the API means working under the terms, which the spike was not
   authorized to accept.
3. On 2026-11-30 the operator decided to record this measurement as blocked, with no API use.
   That closes the test-key route for this bead.
4. No subscription is approved, and buying one is an operator decision.
5. The documented ways in are the API and image URLs returned by it. The terms ask users not to
   scrape the website, and the spike found no documented dump, export, or bulk endpoint. There is
   no permitted way to sample without using the API.

### What would unblock it

Two different permissions are involved. Measuring does not need everything that serving needs.

**To run the measurement**, all of:

1. An operator decision that reverses the 2026-11-30 block and names the access path: the free
   test key (spike operator decision 1), or a named paid tier with the identity and payment
   details it is bought under (operator decision 2). Whoever holds the key accepts the terms.
2. An operator answer on whether legal review is needed first. The spike's operator decision 3
   asks this for content reaching users; a non-published run shows users nothing.
3. Confirmation that the chosen tier supports the protocol. The spike records that the pricing
   page lists MusicBrainz-ID lookup as paid while the API guide shows it on the free key with a
   limit of 1 (provider question 11). Free-tier result caps may also truncate lists and so
   understate edges. The spike judged those caps unfit for catalog-scale enrichment.
4. A re-read of the provider's terms before the first request.

An approved free-key run could estimate hit rate, precision, ambiguity, raw field presence, and,
with a second pass, freshness. It could not pass G4, so it could not by itself produce a GO.

**To count any result toward an integration**, a written permission from TheAudioDB or revised
terms answering at least provider questions 1 (serving from GrooveMap's API against the resale
ban), 2 (retention, refresh, and deletion), 4 (text and artwork licence by name and version),
6 (sources and licences of biographies and other texts), and 9 (organization, app-store, and
self-hosted coverage). The three subjects of this bead also depend on question 5 (the
`strCreativeCommons` flag and album art), question 7 (copying and re-hosting images), and, for
removals, question 8 (how takedowns and corrections are communicated). The spike records that no
question was sent. A paid subscription on its own supplies none of these answers.

### What is known from the rights spike alone

Everything in this table is a statement about published documents, not about returned data.

| Subject | Known | Not known |
| --- | --- | --- |
| Lookup keys | v1 and v2 document artist, release-group (album), and recording (track) lookups by MusicBrainz ID. | How many entities have records, and how many carry a correct MBID. |
| External IDs | The JSON examples include identifiers for other services, such as MusicBrainz, Discogs, AllMusic, and Wikidata. | Which entity types carry which, how often, and how accurately. An ID grants no right to the content it points to. |
| Biographies and descriptions | Documented in many languages. No documented field gives a text's author, source, or licence. One album description example appears, by inference, to be copied from an encyclopedia. | Presence, length, languages, originality, and licence per text. |
| Artist metadata | Factual fields may be fetched, copied, and modified under the stated tier conditions; serving them through GrooveMap's API is not established. The spike does not list the artist fields. | The field inventory, presence, accuracy, and difference from the baseline. |
| Artwork | Documented types include covers, back covers, CD art, spines, label and artist logos, clear art, cutouts, and fan art. Image URLs are returned in JSON. Paid use of custom artwork needs source credit. The rights statements conflict. | Presence per type, which images are custom or licensed, the `strCreativeCommons` values, and any flag for album, track, or label art. |
| Excluded content | Lyrics, video and chart data, and external play counts are documented and fall under the third-party content condition; the spike recommends excluding them. | Their presence; this protocol does not count them toward G3. |
| Delta acquisition | No documented dump, export, bulk, changed-since, or deletion endpoint. v2 artist discography is the largest documented list (limit 500). A `strLocked` flag has no defined meaning. | Change and removal rates, and any update timestamp's reliability. |
| Rate limits | Free 30, Premium 100, and Small Business 120 requests per minute; HTTP 429 on breach. | Whether limits apply per key, address, or application, and any sustained or daily limit. |
| Cost | Free €0; Premium €8 per month on the pricing page ($8 in the API guide); Small Business €20 per month; lifetime $295 individual and $999 business. | Lifetime terms, and which tier covers GrooveMap's use. |

### Entity mappings

These are proposed joins from GrooveMap's side. No provider record has been compared with them.

| TheAudioDB (documented name) | Join key | GrooveMap target | Gap |
| --- | --- | --- | --- |
| Artist | MusicBrainz artist ID, through the `musicbrainz` alias | `catalog_items`, kind `artist` | No `theaudiodb` alias provider. |
| Album | MusicBrainz release-group ID, through the `musicbrainz` alias | `catalog_items`, kind `master`, the kind ADR 0014 pairs a release group with | A release group is not an edition. Album text or art must not be attached to a `release` or `artifact` as edition evidence, and a release must not be presented as having that exact cover. A release group may also be split from its Discogs master until ADR 0014 section 8 re-attaches it. |
| Track | MusicBrainz recording ID | None | ADR 0009 leaves recordings and works undecided as native kinds. Out of scope. |
| Label (artwork types) | Not established: the spike records no label lookup | `catalog_items`, kind `label` | Out of scope until a documented lookup and key exist. |

An entity with no MusicBrainz alias has no ID-keyed join in this protocol. Discogs-only entities
are therefore uncovered unless a returned external ID or a documented lookup supports another
exact join, which is not established. The MusicBrainz-based frame does not measure them.

### Missing identity and schema prerequisites

None of these is needed to run a non-published measurement. All would precede an integration.

- **Alias provider.** The identity vocabulary's provider list is closed and has no TheAudioDB
  entry. Adding one is an additive vocabulary change in `design`, with the matching schema,
  validation, and ADR 0009 amendment, then re-vendoring; any matching constraint belongs to
  `database-schema`.
- **Assertion rules.** A TheAudioDB claim must not mint a catalog item or serve as canonical
  identity. How an alias read from TheAudioDB maps to the closed `source` values, and what
  happens when the provider changes or removes it, needs a decision. A name match would be
  `inference`.
- **Field-level provenance.** Each stored value would need provider, provider record ID, join key
  used, retrieval time, language, source URL for credit, the permission and tier it was fetched
  under, any licence information returned, and preserved notices. It must allow purging one
  value, one record, or the whole provider, including from caches and derived data. This bead did
  not check `database-schema` for an existing structure that does this.
- **Exclusion.** Provider-sourced values must stay out of bulk exports, public datasets,
  embeddings, and model training unless the permission names them.

### Permitted acquisition and delta strategy

**Today: none is approved.** GrooveMap acquires nothing from TheAudioDB.

If both permissions arrive, the starting proposal is ID-keyed lookups through official JSON
endpoints for entities GrooveMap already holds, using v2 on a paid tier because it carries the
key in a header and is the only version the provider says it develops. There is no documented
delta feed, so changes and removals would be found only by fetching held records again, on the
interval the permission sets or the proposed 30 days. A throttle, error, or timeout is not a
removal; a removal rule needs observed provider behaviour. A takedown path and purge on
cancellation would be required unless the permission says otherwise. Images would be neither
copied nor re-hosted, and linking to them would also wait on permission.

### Repository ownership

This is a proposal for gm-design-k1gf; this bead provisions and changes no other repository.

| Concern | Owner |
| --- | --- |
| This evaluation, the go/no-go record, and the identity vocabulary | `design` |
| Acquisition, provider contract, rate limiting, refresh, and removal detection | A source-owned producer following ADR 0005. It would need its own decision and a new repository; neither exists or is proposed for creation now. |
| Provenance and alias persistence, purge support | `database-schema` |
| Loading provider records | A source-matched consumer, decided with the producer |
| Serving, attribution fields, and exclusion from exports | `catalog-api` |
| Visible source credit | Each application that displays provider content |

### Resource estimates

These are arithmetic from documented rate limits, assuming one successful request per lookup and
no retries. The assumption is unverified. Run time excludes audit work, errors, and any follow-up
list or name lookups, each of which adds requests.

| Pass of 1,200 sample lookups | Minimum time |
| --- | --- |
| 15 per minute (half the free limit) | 80 minutes |
| 30 per minute (free limit) | 40 minutes |
| 100 per minute (Premium limit) | 12 minutes |
| 120 per minute (Small Business limit) | 10 minutes |

The proposed protocol uses 15 per minute on the free tier, or at most half the paid tier's limit.
With the freshness pass it needs 2,400 lookups before retries or fallback, spread over at least 30
days.

| Refresh of 1,000,000 held records, one request each | Continuous time | Share of a 30-day interval |
| --- | --- | --- |
| 30 per minute | 23.1 days | 77% |
| 100 per minute | 6.9 days | 23% |
| 120 per minute | 5.8 days | 19% |

The million is a unit for scaling, not a GrooveMap catalog count. At G5's 25% share, one request
per record, and a 30-day interval, the budget covers 324,000 held records at 30 per minute,
1,080,000 at 100, and 1,296,000 at 120. These limits are not offers of sustained throughput
(provider question 12).

Response size, storage, bandwidth, audit hours, and image volume are not estimated: no response
was observed. A measurement spends no money on the free tier; a paid run would cost at least the
approved tier's price, which this bead does not authorize.

### Failures and selection limitations

- **Failure:** the measurement did not run. Every coverage, precision, ambiguity, increment, and
  freshness criterion of this bead is unmet, for the reason above. No request failed, because
  none was made.
- The protocol has not been tested. Frame fields, response shapes, and lookup behaviour may force
  changes, which must be recorded before results are read.
- A MusicBrainz frame measures only entities with MBIDs. It says nothing about Discogs-only
  entities and may favour a provider that joins on MBIDs.
- Equal allocation oversamples small strata. Unweighted pooled figures are not catalog
  estimates.
- The frame is not weighted by what users own or request. This design sends no user data to the
  provider and does not use collection data to select the sample.
- Free-tier caps, if that path is chosen, may limit what can be observed.

## Verdict

**NO-GO**, because the measurement is **BLOCKED on access rights**.

This is not a finding that TheAudioDB has poor coverage or poor identity fit. Fit and
incremental value are unmeasured: G0 is not met, and G1 to G5 have not been evaluated. There is
no measured value that could support an integration.

## Recommendation

1. gm-design-k1gf should treat incremental value, match precision, ambiguity, and freshness as
   unknown, and should not count documented fields as measured coverage.
2. Add no TheAudioDB connector, stored content, API field, image, app feature, repository, or
   subscription, consistent with the rights spike.
3. If the epic's value case justifies further work, the operator should first decide whether to
   put the provider questions to TheAudioDB. A measurement approved separately can run under the
   protocol above, but its results alone cannot justify an integration.
4. If this is reopened, re-read the terms, settle the thresholds and sample design before the
   first request, and record the new run in a dated addition to this record without presenting
   the present record as a measurement.
