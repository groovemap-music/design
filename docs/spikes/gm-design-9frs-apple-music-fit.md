# Spike: Apple Music coverage and identity fit

Status: **BLOCKED** on access rights. Nothing was measured. The verdict is **NO-GO** on the
current evidence. It does not rest on a coverage result: Apple Music's incremental value to
GrooveMap is **unmeasured, not zero**.  
Record date: 2026-12-01 UTC (2026-11-30 local)  
Spike: `gm-design-9frs` (epic `gm-design-7hhd`)  
Depends on: [Apple Music acquisition and reuse boundaries](gm-design-kgbx-apple-music-rights.md)
(`gm-design-kgbx`), called "the rights spike" below  
Related: [ADR 0001](../adr/0001-repository-ownership-boundary.md),
[ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
[ADR 0009](../adr/0009-native-identity-and-provider-aliases.md),
[ADR 0011](../adr/0011-catalog-identifiers-and-manufacturing-credits.md)

This is an engineering record, not legal advice. No product code changed.

## Question

What would Apple Music add to GrooveMap as targeted catalog enrichment: streaming catalog
links, ISRC matches, storefront availability and service metadata? How precise and how
ambiguous would ISRC matching be, how fresh would the data be, and what would it cost to
acquire and keep?

## Method

### What was done

- Read the merged rights spike. Every statement here about Apple, its services and its terms
  comes from that record. No Apple page was read again, so this record adds no new evidence
  about Apple.
- Read this repository's decision records, identity vocabulary and repository catalog for the
  GrooveMap side: entity mappings, missing prerequisites and ownership.
- Applied the operator decision of 2026-11-30, relayed by the dispatcher: record the
  measurement as blocked, with no API use.

### What was not done

For this bead, no request of any kind went to Apple: not to its APIs, feeds, dumps or
websites. No key or token was used, created or looked for, public test keys included. No
account, agreement or purchase was made, and no personal library was touched. No
web-player scraping, third-party copy of Apple data or invented sample stands in for the
measurement. No GrooveMap database or catalog dump was queried, and no baseline count was
taken.

The rights spike has an open operator decision about how its own evidence was retrieved (its
U1, under [Retrieval disclosure](gm-design-kgbx-apple-music-rights.md#retrieval-disclosure)).
This record relies on that evidence as merged and does not resolve U1. It paraphrases Apple's
terms and quotes none of them.

### Why the measurement is blocked

The rights spike's verdict is **NO-GO**, and its recommendation 2 names this bead: record
coverage measurement as blocked on access rights.

| Route to a sample | Why it is closed (rights spike section) |
| --- | --- |
| Apple Music API | Limited to purposes that facilitate end users' Apple Music subscriptions. A small lookup has the same purpose as a large one (section 1). |
| Apple Music Feed | Limited to publicly promoting Apple Music content in the developer's app. Powering internal tools, sharing with third parties and other analysis are named as prohibited (section 1). |
| Enterprise Partner Feed | Apple Music data is not available from it (section 1). |
| Music Atlas | Eligibility and terms were not reviewed (section 1). It is not an available route. |
| Website or web player | Scraping, copying and analysis are barred (section 1). |

The limit also covers what a measurement produces. Match tables, availability series and
coverage statistics derived from Apple responses are themselves not permitted (section 2,
"Derived data"), and storing the responses is treated as not permitted (section 3). A sample
could therefore not be collected, kept or reported. Membership, a token or the annual fee
would not change this (rights spike verdict).

### What would unblock it

All of the following, in this order. None of them is started or approved here.

1. **Operator:** settle U1: accept the rights spike's evidence, or have a person re-read the
   cited clauses in a browser.
2. **Operator:** decide whether to ask Apple for permission at all (U2). That outreach is not
   part of this spike. Music Atlas is one possible channel; whether GrooveMap is eligible is
   unknown.
3. **Licence:** obtain written permission from Apple, as an agreement or an express written
   exception. Rights spike recommendation 3 says it must name at least:
   - catalog enrichment and ISRC matching;
   - which fields may be stored, and for how long;
   - derived data;
   - redistribution through GrooveMap's API and exports;
   - commercial tiers;
   - storefront scope;
   - attribution;
   - what must be deleted on termination.
4. **This measurement's own condition:** that permission must also cover bounded sampling,
   and keeping and publishing aggregate coverage, precision and ambiguity figures in a public
   repository. If it covers use but not publication, this record cannot be completed here.
5. **Then:** only the account, membership and credentials that the permission requires, each
   approved by the operator. Recheck the agreement revision and the feed restriction first
   (rights spike recommendation 5), and resolve the acquisition unknowns U3 to U6.
6. **Before any sample:** close the identity prerequisites listed below, or amend the sample
   frame, and confirm the thresholds.

A paid membership, a working token or a free tier does not unblock it. Neither does a user's
own Apple Music authorization, which does not turn catalog analysis into a permitted
purpose.

Permission for display-only or promotional use would not unblock it either.

### Proposed decision thresholds

These were written on 2026-11-30, before any evaluation. No Apple catalog record had been
sampled by this bead or by the rights spike. They have **never been evaluated**. They are
proposals for `gm-design-d1hs` or the operator to confirm before a sample is drawn, not
agreed bars. Intervals are two-sided 95% Wilson score intervals.

| # | Gate | Proposed bar | If it fails |
| --- | --- | --- | --- |
| T0 | Access | The written permission above exists before the first request | Stop. Nothing below runs. |
| T1 | Run validity | At least 95% of planned observations end as present or absent. Errors, throttled requests and skipped requests stay "not queried" and are reported | Report the run as incomplete. Give no coverage figure. |
| T2 | Coverage | In the primary storefront, the lower bound for the share of ISRCs with at least one candidate is at least 50%. The gate uses the stratum-weighted estimate, with a 95% interval whose method for the weights is fixed before the draw. For scale only, an unweighted Wilson bound would need at least 840 of 1,600 | NO-GO for ISRC enrichment |
| T3 | Match precision | On 400 reviewed single-candidate matches, the lower bound of recording-level precision is at least 98%. That allows at most 2 wrong matches | No automatic acceptance. Review-only or NO-GO. |
| T4 | Ambiguity | At most 20% of matched ISRCs have more than one candidate in the primary storefront (point estimate, interval reported) | Matching is a review queue. Size it before any GO. |
| T5 | Incremental value | At least 25% of sampled ISRCs gain a link that GrooveMap does not already hold from an openly licensed source | NO-GO: too little is added |
| T6 | Freshness | A repeat pass 30 days later changes presence or the candidate set for at most 5% of observations, and the permitted refresh rate supports any maximum age the permission sets | Shorten the refresh interval and re-cost, or NO-GO |
| T7 | Cost and operations | The operator accepts the quoted licence price, the annual fee, the request budget and a provable purge on termination | NO-GO |

The bars for T2, T4, T5 and T6 are judgement calls with no measured basis. T7 has no number
because no licence price is known.

### Sample design (specified, not drawn)

| Item | Design |
| --- | --- |
| Unit | One distinct, syntactically valid, normalized ISRC in one storefront |
| Frame | Distinct ISRCs on recordings in one pinned catalog snapshot. GrooveMap has no recording entity today, so **this frame does not exist** |
| Fallback frame | Distinct ISRC strings from Discogs release identifiers whose raw type is `ISRC`, in one pinned dump. These are release-level annotations, so results would describe that population and **not** recording coverage. Using it needs an explicit decision |
| Strata | Release period (before 1990, 1990–2009, 2010–2019, 2020 or later) by title script (Latin, non-Latin): 8 strata. The earliest dated release carrying the ISRC sets the period. Undated ISRCs and mixed-script titles are counted and reported, with their assignment rule fixed before the draw |
| Size | 200 ISRCs per stratum, 1,600 in total. A stratum with fewer is taken whole and reported |
| Selection | Rank each stratum by SHA-256 of `gm-design-9frs/v1` followed by a line feed and the normalized ISRC, as UTF-8; take the lowest 200. Record the snapshot identity, its digest, the frame count per stratum and the digest of the selected list |
| Storefronts | 4, one of them primary. They are named, with reasons, before the draw. All 1,600 ISRCs are queried in each: 6,400 observations per pass |
| Weighting | Report each stratum, and weight pooled estimates by frame share. The allocation is equal, not proportional |
| Precision review | 400 single-candidate matches from the primary storefront, proportional to the single-candidate count in each stratum, ordered by the same hash with the salt `gm-design-9frs/v1/review`. If fewer exist, review all of them and recompute T3's error allowance |
| Review standard | A match is right only if it is the same recording and version (mix, edit, live or studio take, remaster treatment fixed in advance). Reviewers use evidence beyond the matching ISRC. "Cannot tell" counts as not right |

At 200 observations, a stratum proportion near 50% has a 95% half-width of about 6.9 points.
A simple random sample of 1,600 would have about 2.4 points; the weighted, equally allocated
sample will be less precise than that.

Any storage of the selected ISRCs or of results must follow the permission obtained, not this
design.

## Evidence

### Measurement results

| Required measure | Value |
| --- | --- |
| Sample size, planned | 1,600 ISRCs, 4 storefronts, 6,400 observations per pass |
| Sample size, **actual** | **0** ISRCs, **0** storefronts, **0** observations |
| Requests to Apple for this bead | 0 |
| Sample frame counts and sample digest | Not produced |
| Coverage | Not measured |
| Match precision | Not measured; 0 matches reviewed |
| Ambiguity (ISRC to candidate count) | Not measured |
| Storefront differences | Not measured |
| Incremental fields and edges | Not measured; 0 verified |
| Freshness, observed | Not measured |
| Thresholds T0–T7 | T0 not met. T1–T7 not evaluated |

An empty result here is a missing observation. It is not evidence that any recording is
absent from Apple Music, or that coverage is low or high.

### What is known from the rights spike alone

These are documentation statements and design constraints as that spike records them, not
observations of data. Its evidence date and U1 apply.

| Topic | Known | Not known |
| --- | --- | --- |
| Rights | NO-GO for acquiring, storing, deriving or redistributing as catalog enrichment (sections 1–3) | Whether a written agreement would permit it, and on what terms (U2) |
| ISRC lookup | The documentation index lists a lookup of one or more songs by ISRC values | Response behaviour and cardinality. The index wording does not prove how many songs one ISRC returns (U6) |
| Storefronts | The API treats a storefront as a region-specific catalog location, and the index lists a lookup of equivalent content across storefronts (section 6) | How availability, IDs and names actually differ (U6) |
| Bulk and refresh | The feed offers albums, songs, artists and popularity charts, and is documented as fully refreshed every 24 hours | Which fields those objects carry (U6). No consumer freshness duty or maximum age was found. Apple disclaims timeliness |
| Credentials | Developer tokens are signed with a key tied to a media identifier; user data also needs a Music User Token | Token lifetime and claims, eligibility and feed approval (U3) |
| Limits | Apple may impose or change capacity and transaction limits | Any numeric limit or error behaviour (U4) |
| Storage and deletion | No express right to store catalog metadata was found. Termination requires stopping use and erasing information pertaining to the services | Any caching rule elsewhere (U5); how far erasure reaches (U8) |
| Artwork and previews | Narrow display-only conditions. They cannot become GrooveMap assets, and preview audio is not for analysis (section 2) | Not examined further: this measurement does not need them |
| Personal libraries | Out of scope and not catalog evidence | Not applicable |
| Commercial use and cost | No general commercial data licence was found. The Developer Program is 99 USD per membership year and buys no data rights. Fee waivers exist for some legal entities (section 5) | Price of a data licence or of Music Atlas |
| Open-source links | Not evaluated | Whether an Apple Music ID or URL from an openly licensed source may be kept or shown (U7) |

### Entity mappings

Every row is a **hypothetical** mapping for a permitted future prototype. None is approved,
and no Apple object shape was verified (U6).

| Apple Music object | Candidate GrooveMap target | Fit | Constraint |
| --- | --- | --- | --- |
| Song | A recording | **No target.** ADR 0009 leaves recordings and works undecided as native kinds | An ISRC identifies a recording, not a release edition |
| Album | A `release`, `master` or `artifact` | Unresolved. No rule says which level an Apple album is | A shared ISRC cannot link an album to a Discogs or MusicBrainz release |
| Artist | `artist` catalog item | Level exists, matching rule does not | A name match is not identity. Needs its own evidence and review |
| Storefront presence | An observation about a provider resource in one storefront | **No target.** ADR 0009's `observations` are user-captured evidence about a copy or artifact, and must not be reused for this | Present, absent and not queried stay distinct |
| Service link or URL | A provider-scoped link on a matched entity | No target; the mapped entity must exist first | Subject to U7 and to the permission's display and branding terms |

### Candidate incremental fields and edges

This lists what the bead asks to measure. Each count is **unmeasured**, and presence in this
table does not show that Apple supplies the field or that GrooveMap lacks it.

| Candidate | Measure, if ever permitted | GrooveMap baseline to take first |
| --- | --- | --- |
| Recording to streaming link edge | Share of sampled ISRCs gaining a link (T5) | Links already held from openly licensed sources: not counted |
| ISRC to provider song candidates | Candidate count per ISRC and storefront: zero, one, many | None: `isrc` is unminted |
| Storefront availability | Present, absent, not queried per ISRC and storefront | Not assessed |
| Service metadata | Per permitted field: fill rate and disagreement with held values | Not assessed; the field list is unverified (U6) |
| Artist and album links | Only after their mapping rules exist | Not assessed |

### Provenance

A permitted design would need these on every Apple-derived value:

- the observation key from rights spike section 6: storefront, Apple resource ID,
  observed-at time and source terms revision;
- the acquisition path, the request or delivery batch, and the query ISRC that produced it;
- the alias `source`. A match made by ISRC is a heuristic proposal, so it is `inference`
  with a confidence, never an assertion. A reviewer's acceptance needs its own recorded
  decision;
- per-row and per-field separation from other providers' data, including derived values and
  caches, so that a purge can be run and proved (rights spike section 3).

### Missing identity and schema prerequisites

| # | Prerequisite | State today |
| --- | --- | --- |
| P1 | A recording entity, and its relation to releases, artifacts and works | Not decided (ADR 0009) |
| P2 | A recording-level ISRC source with provenance | `isrc` is reserved and unminted. ADR 0011 says the Discogs `ISRC` string is a release-level annotation and must not mint it; the raw type is kept in the identifier block as `other` |
| P3 | A producer that delivers recordings | Neither current event contract has a recording entity. ADR 0005 lists Discogs artists, labels, masters and releases, and MusicBrainz artists, labels, release groups and releases. Whether either source's release payload carries usable track-level ISRCs was not checked |
| P4 | An Apple Music provider in the closed identity vocabulary | Absent. Adding one is a vocabulary change and re-vendoring, and needs a decision first |
| P5 | One-to-many handling | ADR 0009 requires uniqueness on provider, entity kind and external ID for the current row, so one ISRC alias names one native entity. Several Apple songs sharing an ISRC need separate candidate rows keyed by Apple ID and storefront, with review. No such store exists for recordings |
| P6 | Storefront-scoped observations and availability history | No schema |
| P7 | Purge by provider across relational, graph, cache, export and derived stores | Not designed or verified for this provider |

These are findings, not filed work. P1 to P3 would block a recording-level sample even if
Apple granted permission tomorrow, unless the fallback frame is accepted.

### Acquisition and delta strategy

**Permitted today: none.** No acquisition path, targeted or bulk, and no delta process is
permitted for this purpose.

If written permission is obtained, the permission decides the path. Until it does:

- plan targeted lookups for ISRCs GrooveMap already holds. Do not assume a bulk export may
  be used;
- do not assume an incremental feed exists. The rights spike records a daily full refresh.
  It records no change or deletion feed either way, and lists documentation it did not
  read;
- treat a delta as a comparison of two permitted observations with the same key fields, only
  if the permission allows keeping history;
- never turn a failed or skipped lookup into an absence or a deletion;
- set refresh and maximum age from the permission, and purge on termination.

### Repository ownership

No repository gets new work from this record. If the decision is ever reopened as a GO, the
current boundaries suggest:

| Concern | Owner | Basis |
| --- | --- | --- |
| Decision records, identity vocabulary, provider licensing record | `design` | Repository catalog |
| Runnable schema for recordings, candidates and availability | `database-schema` | ADR 0001 |
| Shared alias resolution and the vendored vocabulary | `python-libraries` | ADR 0009 |
| Apple acquisition, normalization and its event contract | A separate source-owned producer, not either existing one. It is not named or provisioned | ADR 0005's source-owned boundary |
| Loading and projection | Source-specific consumers, to be decided with the producer | ADR 0005 pattern |
| API exposure, matching review and attribution display | `catalog-api` and `graph-explorer`, only for what the permission allows | Repository catalog |

### Resource estimates

**Used by this bead:** no Apple requests, no fee, no stored Apple data.

**If the measurement were permitted**, these follow from the design above. They are planning
figures, not measurements.

| Resource | Estimate | Assumption |
| --- | --- | --- |
| Lookups, first pass | At most 6,400 | One ISRC per request per storefront. The index mentions multiple values, but any batch size is unverified |
| Lookups, with the 30-day repeat for T6 | At most 12,800, before retries | Same |
| Run time per pass | About 1 hour 47 minutes | A self-chosen pace of 1 request per second. This is **not** an Apple limit; none is known (U4) |
| Calendar time | At least 30 days | Set by T6, after access and prerequisites |
| Precision review | About 13 hours for 400 matches, one reviewer | 2 minutes per match, not timed. A second reviewer adds as much |
| Result storage | 6,400 observations per pass, plus one row per returned candidate | Byte size unknown: no response was seen |
| Membership | 99 USD per membership year | Rights spike section 5. Buys no data rights |
| Data licence | Unknown | U2 |

Production request, storage and refresh costs cannot be estimated. They depend on an ISRC
population GrooveMap does not have, unverified batch sizes and limits, and unknown licence
terms.

### Failures and selection limitations

- **The measurement failed to run.** Every quantitative acceptance item is blocked: sample,
  precision, ambiguity, incremental counts and observed freshness. This artifact does not
  satisfy them with substitutes.
- **No sample was drawn**, from either side. The design is reproducible on paper only: it has
  not been run against a snapshot, so strata may prove empty or too small.
- **Evidence is second-hand.** Apple facts come from the rights spike alone. It reviewed
  public terms and a limited set of pages, left several unread, and carries U1.
- **Frame bias, if run.** A catalog-derived ISRC frame would cover only recordings GrooveMap
  already knows and that have an ISRC. It would likely under-represent older, small-label
  and physical-only releases, and could not show what Apple has that GrooveMap lacks. The
  fallback frame adds the errors of release-level annotation.
- **Design bias.** Four storefronts say nothing about the others. Title script is a rough
  proxy for market and language. Equal allocation needs weighting. One 30-day repeat is a
  single freshness window.
- **GrooveMap side.** The mappings and prerequisites come from this repository's records.
  Sibling repositories' code and deployed data were not inspected.

## Verdict

**NO-GO.** The measurement is **blocked on access rights**.

- Neither documented data path permits sampling for coverage or identity analysis, and no
  other reviewed route is available.
- No coverage, precision, ambiguity, incremental-value or freshness result exists. The
  verdict is not a finding that Apple Music coverage or identity fit is poor. **Incremental
  value is unmeasured, not zero.**
- Even with permission, recording-level matching has no GrooveMap entity or ISRC source to
  attach to (P1–P3).

## Recommendation

1. `gm-design-d1hs` should treat this bead as supplying **no measured value** for or against
   an integration. Its decision rests on the rights spike's NO-GO.
2. Do not ingest, sample, cache or analyse Apple Music data. Do not buy membership, create
   keys, add an Apple Music provider or file implementation work on this evidence.
3. Do not substitute scraping, a third-party copy of Apple data, user libraries or invented
   figures for the missing measurement.
4. Reopen only through [What would unblock it](#what-would-unblock-it). Then confirm the
   thresholds before drawing the sample, and settle P1 to P3 or explicitly accept the
   narrower fallback frame and its claims.
5. If only outbound streaming links matter, examine U7 with openly licensed sources in a
   separate bead. Neither this record nor the rights spike approves that use.

## Sources

No external source was retrieved for this record.

- [Apple Music acquisition and reuse boundaries](gm-design-kgbx-apple-music-rights.md): all
  statements about Apple. Its own sources and retrieval dates are listed there.
- This repository: [ADR 0001](../adr/0001-repository-ownership-boundary.md),
  [ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
  [ADR 0009](../adr/0009-native-identity-and-provider-aliases.md),
  [ADR 0011](../adr/0011-catalog-identifiers-and-manufacturing-credits.md), the
  [identity vocabulary](../../taxonomy/identity/README.md) and the
  [repository catalog](../../catalog/repositories.json).
