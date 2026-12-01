# ADR 0021: No Apple Music ingestion (NO-GO)

- Status: Accepted, 2026-11-30
- Decision bead: `gm-design-d1hs` (epic `gm-design-7hhd`)

## Context

GrooveMap evaluated Apple Music as targeted catalog enrichment: streaming catalog links, ISRC
matching, storefront availability and service metadata. Two spikes are the whole evidence for
this record:

- [Apple Music acquisition and reuse boundaries](../spikes/gm-design-kgbx-apple-music-rights.md)
  (`gm-design-kgbx`), the **rights spike**. Verdict: NO-GO for acquiring, storing or
  redistributing Apple Music data as catalog enrichment under the public terms it reviewed.
- [Apple Music coverage and identity fit](../spikes/gm-design-9frs-apple-music-fit.md)
  (`gm-design-9frs`), the **fit spike**. Status: BLOCKED on access rights. Its sample is zero,
  and Apple Music's incremental value is **unmeasured, not zero**.

On 2026-11-30 the operator decided that the rights spike's evidence is merged with its
[retrieval disclosure](../spikes/gm-design-kgbx-apple-music-rights.md#retrieval-disclosure), and
that the measurement is recorded as blocked, with no requests to Apple.

No request of any kind went to Apple to write this record. Every statement here about Apple
comes from the two spikes, paraphrased, and carries their evidence date and limits. It is an
engineering reading of public terms, not legal advice.

## Decision

**NO-GO.** GrooveMap does not integrate Apple Music as a data provider. No implementation work
is planned or filed, and no bounded first integration exists.

The question was whether measured value and permitted usage justify an integration.

| Test | Result | Basis |
| --- | --- | --- |
| Permitted usage | **Fails.** Neither documented data path allows this use. | Rights spike, sections 1 to 3 |
| Measured value | **No result**, for or against. | Fit spike, "Measurement results" |

Permitted usage decides it. A value result, however good, could not make a use permitted.

### Rationale

- The Apple Music API is limited to purposes that facilitate end users' Apple Music
  subscriptions. Apple Music Feed is limited to publicly promoting Apple Music content in the
  developer's app. Catalog enrichment, identity matching, analysis and redistribution through
  GrooveMap are outside both, at any request volume.
- Apple Music data is not available from the Enterprise Partner Feed. Music Atlas is not an
  available route: its eligibility and terms were not reviewed. The terms reviewed bar scraping
  the website or web player.
- No express right to store catalog metadata was found, and termination carries an erasure duty.
- Derived data, including match tables, availability history and coverage statistics, is not
  permitted either. So the measurement could not collect, keep or report a sample.
- Developer Program membership, a token, a free tier, a user's own Apple Music authorization or
  an annual fee would not change any of this.
- Separately from rights, recording-level matching has no GrooveMap entity or ISRC source to
  attach to. The fit spike's prerequisites P1 to P3 record this.

The verdict covers the public terms reviewed. It does not find that Apple would refuse a written
agreement, or that Apple Music's coverage or identity fit is poor.

### What GrooveMap does instead

Nothing new replaces this integration. This record adds no provider, data source, product
surface or work item.

- Catalog ingestion stays with the sources and owners that
  [ADR 0005](0005-source-owned-catalog-ingestion.md) sets for Discogs and MusicBrainz.
- GrooveMap therefore gains no Apple-derived streaming links, ISRC matches, storefront
  availability or service metadata. That is an accepted gap of unmeasured size.
- Nothing stands in for Apple data: no scraping, third-party copy of Apple data, user library or
  invented figure.
- Outbound streaming links taken from openly licensed sources, without calling Apple, are
  **neither approved nor rejected** (open question U7). Examining them needs a separate bead,
  which only the operator should ask for. None is filed.
- A user-facing playback or playlist feature, or a promotional surface, within MusicKit or feed
  terms was not evaluated. This record approves neither. Neither would supply catalog data.

### Allowed data and use scope

| Activity | Allowed under this decision |
| --- | --- |
| Acquire Apple Music data through the API, a feed, a dump, scraping or a third-party copy, including a small lookup or a measurement sample | No |
| Store or cache it | No |
| Derive from it: matches, availability history, statistics, models or embeddings | No |
| Display, redistribute, proxy or charge for it, including artwork and preview audio | No |
| Ingest personal libraries, playlists or listening history | No |
| Add an Apple Music provider to the identity vocabulary, an event contract or a schema | No |
| Buy membership, accept an agreement, or create keys or tokens for enrichment | No |
| Contact Apple about permission | Not authorized here; operator decision Q2 |
| Keep GrooveMap's own research records that paraphrase and cite Apple's terms | Yes, subject to operator decision Q1 |

This record does not review data GrooveMap already receives from other sources, and the spikes
inspected no sibling repository code or deployed data.

### Costs

| Item | Cost | Basis |
| --- | --- | --- |
| This decision | No fee, no Apple request, no stored Apple data, no infrastructure | This record |
| Spikes | No fee and no purchase. The rights spike downloaded the pages listed in its disclosure; the fit spike made no request to Apple | Both spikes |
| Developer Program membership, not bought | 99 USD per membership year, or local currency. It buys no data rights. Fee waivers exist for some legal entities | Rights spike, section 5 |
| Data licence or Music Atlas | Unknown | Rights spike, U2 |
| Measurement, only if permitted | Planning figures: at most 6,400 lookups per pass and 12,800 with the 30-day repeat, before retries; about 13 hours of match review for one reviewer; at least 30 calendar days | Fit spike, "Resource estimates" |
| Production requests, storage and refresh | Cannot be estimated | Fit spike, "Resource estimates" |

## Reopening this provider

This provider is reopened only by **written permission from Apple**, as an agreement or an
express written exception. It must name at least:

1. catalog enrichment and ISRC matching;
2. which fields may be stored, and for how long;
3. derived data;
4. redistribution through GrooveMap's API and exports;
5. commercial tiers;
6. storefront scope;
7. attribution;
8. what must be deleted on termination.

To complete the measurement, the same permission must **also** cover:

9. bounded sampling;
10. keeping and publishing aggregate coverage, precision and ambiguity figures in a public
    repository.

If the permission covers use but not publication, the fit spike's record cannot be completed in
this repository. Display-only or promotional permission does not reopen this decision. Neither
does anything listed under Rationale as changing nothing.

Permission reopens the evaluation. It is not a GO. The work then returns to planning, in this
order:

1. Settle Q1.
2. Recheck the agreement revision and the feed restriction, and resolve the rights spike's
   unknowns U3 to U6 and U8 (tokens and eligibility, limits, caching, response behaviour, and
   the reach of erasure).
3. Obtain only the account, membership and credentials the permission requires, each approved by
   the operator.
4. Close the fit spike's identity and schema prerequisites P1 to P7 as far as the planned use
   needs them. Before any sample, close P1 to P3 or explicitly accept the narrower release-level
   fallback frame and its limited claims (Q4).
5. Confirm thresholds T0 to T7 before drawing the sample, then run the measurement.
6. Record a new decision that amends or supersedes this one. Only a GO there allows
   implementation planning.

## Unresolved operator decisions

None of these blocks the NO-GO. Without an answer, the NO-GO stands.

| # | Question | State |
| --- | --- | --- |
| Q1 | Rights spike U1. Before anyone relies on its evidence to reopen this provider, must a person re-read the cited clauses in a browser? May its short quoted phrases stay in a public repository, given the limits Apple's website terms put on republication? | The operator decided on 2026-11-30 that the evidence is merged with its disclosure. No separate answer on a browser re-read or on the quoted phrases is recorded. This record quotes none of Apple's terms. |
| Q2 | Do you want to ask Apple for written permission covering items 1 to 10 above? If so, who asks, and through which channel: the developer program, Music Atlas (eligibility unknown) or another agreement? | Open (U2). No outreach is authorized. |
| Q3 | If Apple quotes terms, will you accept the licence price, the annual fee, the request budget and a provable purge on termination? | Cannot be answered until terms exist (threshold T7). |
| Q4 | Before any permitted sample: do you confirm thresholds T0 to T7? Which four storefronts, and which is primary? Must P1 to P3 be closed, or do you accept the release-level Discogs `ISRC` fallback frame? | Open. The thresholds are proposals and were never evaluated. |
| Q5 | Separately from reopening this provider: do you want a bead to examine whether GrooveMap may keep or show an Apple Music ID or URL received from an openly licensed source, and whether a plain text link needs a badge? | Open (U7). It needs a field-level and legal review. |

## Ownership

| Concern | Owner |
| --- | --- |
| This record, the provider licensing survey, and noticing a reason to revisit | `design` |
| Q1 to Q5, any outreach, any purchase or agreement | The operator |
| Implementation | No repository. No work is filed |

The fit spike's
[repository ownership table](../spikes/gm-design-9frs-apple-music-fit.md#repository-ownership)
suggests owners for a later GO, including a separate source-owned producer that is neither named
nor provisioned. This record assigns none of that work.

## Consequences

- The epic `gm-design-7hhd` can close on this NO-GO. A later reopening is new planning work that
  cites this record.
- GrooveMap takes on no Apple dependency, credential, fee, erasure duty or attribution duty.
- Whether Apple Music would add useful links or matches stays unknown.
- Apple can change its terms. A change does not by itself reverse this decision, and anyone
  revisiting it must not assume the spikes' reading is still current.
