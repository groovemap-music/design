# ADR 0023: No Last.fm ingestion (NO-GO, defer)

- Status: Accepted, 2026-11-30
- Decision bead: `gm-design-anp1` (epic `gm-design-xc87`)

## Context

GrooveMap evaluated Last.fm as a source of community tags, similar artists and tracks, and
audience popularity. Two spikes are the whole evidence about Last.fm for this record:

- [Last.fm acquisition and reuse boundaries](../spikes/gm-design-0lwb-lastfm-rights.md)
  (`gm-design-0lwb`), the **rights spike**. Verdict: NO-GO (defer). The rights GrooveMap would
  need are not established.
- [Last.fm coverage and identity fit](../spikes/gm-design-rjjo-lastfm-fit.md)
  (`gm-design-rjjo`), the **fit spike**. Status: blocked on access rights. Its sample is zero.
  Coverage, match precision, ambiguity and incremental value are **unknown, not zero**.

On 2026-11-30 the operator decided that the rights spike's evidence is merged with its
disclosure of what was fetched, which is in the rights spike's
[Method](../spikes/gm-design-0lwb-lastfm-rights.md#method), and that the measurement is recorded
as blocked, with no requests to Last.fm.

No request of any kind went to Last.fm to write this record, and nobody was contacted. Every
statement here about Last.fm comes from the two spikes and is only as current as the rights
spike's retrieval date, 2026-12-01 UTC (2026-11-30 in the Americas). The API terms it read show
no version or last-updated date. Clause numbers refer to those API terms. This record paraphrases
them. It is an engineering reading of published terms for a product decision, not legal advice.

## Decision

**NO-GO (defer).** GrooveMap does not integrate Last.fm as a data provider. No implementation
work is planned or filed, no bounded first integration exists, and the epic is not replanned.

The question was whether measured value and permitted usage justify an integration.

| Test | Result | Basis |
| --- | --- | --- |
| Permitted usage | **Not established.** No intended GrooveMap use is cleared. | Rights spike, "Verdict" |
| Measured value | **No result**, for or against. Nothing was measured. | Fit spike, "Measured results" |

Permitted usage decides it. A value result, however good, could not supply the missing rights.
This record must not be cited as evidence that Last.fm lacks coverage, matches poorly or adds
nothing.

### Rationale

- The API licence is for noncommercial use only (3.1), and commercial use needs an agreement
  first (3.2). GrooveMap has none. [ADR 0003](0003-agpl-commercial-licensing.md) offers
  GrooveMap under a commercial license beside AGPL, so no GrooveMap use can be assumed to be
  noncommercial. A free hosted deployment alone does not settle it.
- Stored and otherwise used Last.fm data is capped at 100 MB in total without prior written
  consent (4.3.4). Spread over the 10,203,002 artists the fit spike cites from one Discogs dump,
  that is about 9.8 bytes per artist. This arithmetic rules out persisting signals for all of
  them under the cap. It says nothing about how many of them Last.fm covers.
- A licensee may not sublicense the data or add terms or restrictions to it (4.3.1 to 4.3.3).
  Passing it on through GrooveMap's API, MCP tools, exports or shipped data should be treated as
  not permitted. Public pages that use the web services need prior written approval (2.7).
- Nothing read places recommendations, embeddings, graph edges or model weights built from the
  data outside the licence, the cap or the deletion duty. Whether they are outside is unknown,
  and they are treated as covered. Termination, which Last.fm may do at any time, requires all
  Last.fm data to be deleted (9.2, 9.3).
- The documented API is the only route the API terms permit (2.6). The pages read offer no bulk
  product. Website scraping is barred, and the research-only Last.fm dataset published with the
  Million Song Dataset is neither licensed for this use nor current.
- A small evaluation sample does not avoid this. Last.fm asks to be contacted before commercial
  or research use, and no one is authorized to contact it. Fitting under the cap would settle
  size only, not the purpose of the evaluation or the rights to its results.

The verdict does not find that the API is unusable by anyone, or that Last.fm would refuse a
written agreement. The published terms describe a small, noncommercial use that meets their
approval conditions. No current GrooveMap use has been shown to fit that description.

### What GrooveMap does instead

Nothing new replaces this integration. This record adds no provider, data source, product
surface or work item.

- Catalog ingestion stays with the sources and owners that
  [ADR 0005](0005-source-owned-catalog-ingestion.md) sets for Discogs and MusicBrainz, each
  under its own terms. See [provider licensing](../research/provider-licensing.md).
- Similar-artist work stays as [ADR 0013](0013-pgvector-catalog-embeddings.md) and its
  amendments set it, and MusicBrainz tag mapping stays as
  [ADR 0020](0020-mb-tag-genre-lookup.md) sets it. Neither was compared with Last.fm, and
  neither is claimed to replace it. This record does not change the MusicBrainz terms that apply
  to tags.
- GrooveMap therefore gains no Last.fm community tags, similar artists or tracks, listener or
  play counts, charts or history import. That is an accepted gap of unmeasured size.
- Nothing stands in for Last.fm data: no scraping, mirror, third-party copy or invented figure.
- The fit spike notes that a maintainer could add ListenBrainz's CC0 listening dataset to a
  later comparison. It was not evaluated, and it is **neither approved nor rejected** here as a
  source. Examining it would need a separate bead, which only the operator should ask for. None
  is filed.

### Allowed data and use scope

| Activity | Allowed under this decision |
| --- | --- |
| Create an account or API key, accept the API terms, or use a published or test key | No |
| Acquire Last.fm data through the API, scraping, a dump or a third-party copy, including a small lookup or a measurement sample | No |
| Store or cache it, including as a test fixture | No |
| Derive from it: match tables, recommendations, graph edges, rankings, embeddings, models or aggregate statistics | No |
| Display, redistribute or proxy it through GrooveMap's UI, API, MCP tools, exports or shipped data, including images, artwork, audio, biographies and wiki text | No |
| Collect or import user profiles, histories, libraries or friends, including an owner's import of their own history | No |
| Send scrobbles or use Last.fm marks or buttons | No |
| Add a client, connector, ingestion job or schema, or add `lastfm` to the identity vocabulary or an event contract | No |
| Contact Last.fm | Not authorized here; operator decision Q2 |
| Keep GrooveMap's own research records about Last.fm's terms | Yes. The two merged spikes stay as they are |

This record does not review data GrooveMap receives from other sources, and the spikes inspected
no deployed data.

### Costs

| Item | Cost | Basis |
| --- | --- | --- |
| This decision | No fee, no Last.fm request, no stored Last.fm data, no infrastructure | This record |
| Spikes | No fee or purchase. The rights spike read public pages, one request each. The fit spike made no request to Last.fm. Neither called an API method or collected catalog data into the repository | Both spikes |
| Default API fee | None published. Last.fm reserves a future share of revenue from use of its data, on terms to be negotiated | Rights spike, "Cost, approvals and other obligations" |
| Commercial agreement, more than 100 MB, higher rate limits | Fees, revenue share, minimums, lead time and availability are unknown. Higher limits may carry extra terms or charges | Rights spike |
| Non-price obligations | Attribution and links, approval of public pages and mark use, consent before publicity, deletion on termination, and a broad indemnity from the licensee | Rights spike |
| Measurement, only if permitted | 4,200 primary calls for 1,200 artists and 600 tracks, about 70 minutes of requests at an assumed 1 request per second. Retries, pagination, second lookups and freshness re-requests add to it | Fit spike, "Resource estimates" |
| One pass over the 10,203,002 artists, for scale only | 30,609,006 calls, about 354 days at the same assumed rate, tracks excluded. The rate is not a Last.fm quota | Fit spike, "Resource estimates" |
| Response bytes, review effort, engineering, storage and refresh | Unknown | Fit spike, "Resource estimates" |

## Reopening this provider

Reopening has two stages. Each needs written rights from Last.fm. An API key, a reply that does
not grant the rights below, or silence meets neither. Neither does a sample kept under 100 MB or
a copy from a third party.

### Stage 1: permission to evaluate

This allows only the measurement. It is not a production licence and not a GO. All of these are
needed, in order:

1. An operator decision to pursue Last.fm that replaces the 2026-11-30 decision, authorizes
   contact with `partners@last.fm` and names the legal entity (Q1 to Q3).
2. **Written permission from Last.fm covering the evaluation**, stated separately from any
   production use. It must cover at least:
   - research or evaluation toward a commercial product;
   - the methods in the fit spike's
     [request plan](../spikes/gm-design-rjjo-lastfm-fit.md#request-plan), with request and
     concurrency limits;
   - a storage allowance and retention period for raw responses, the match table, human
     adjudication and backups;
   - publishing aggregate results in this public repository, and whether they survive
     termination or deletion;
   - comparing and blending Last.fm tags and similarity with other sources, including any
     model-assisted step, if one is wanted.
3. Operator acceptance of that permission and of the account terms, legal review of what the
   rights spike leaves unknown, and a named holder of the key (Q5 and Q6).

Then, before the first request, confirm the thresholds (Q7) and meet the fit spike's design as
written, or date any amendment. It fixes
[gates G0 and T1 to T8](../spikes/gm-design-rjjo-lastfm-fit.md#proposed-decision-thresholds),
the sample, the matching procedure and the baselines. Check the method documentation the spike
marks as unconfirmed, and check that the pinned dumps are still available.

### Stage 2: licence for production use

A production GO needs **signed written terms**. The rights spike's
[proposed agreement](../spikes/gm-design-0lwb-lastfm-rights.md#proposed-agreement-not-sent),
which has not been sent, must be answered on each point:

1. **Parties and deployments:** the licensed entity; hosted, commercial-license and self-hosted
   AGPL deployments; contractors and processors; who needs a key and who accepts terms; and an
   express resolution of clauses 4.3.1 to 4.3.3 for each.
2. **Purpose:** commercial use for discovery and recommendations, with the scope of
   "commercial", territories, term and renewal; research or evaluation use stated separately.
3. **Acquisition:** permitted methods or a bulk export, request and concurrency limits, service
   expectations, and notice before methods or data are withdrawn.
4. **Data classes:** artist, album and track tags with weights; similarity with scores; any
   counts. User data is excluded unless separately negotiated. Text and image rights are each
   stated, with third-party clearance, or excluded.
5. **Storage:** a defined catalog-scale allowance replacing the 100 MB cap, covering raw and
   normalized data, indexes, replicas and backups, with refresh and retention periods.
6. **Derived data:** ownership and permitted use of recommendations, graph edges, rankings,
   embeddings, models and aggregates; whether blending and filtering are allowed; and which of
   these survive termination.
7. **Redistribution:** what GrooveMap's UI, API, MCP tools and exports may return, what
   recipients may do with it, and how this fits AGPL and commercial licensing, with every
   prohibition named.
8. **Attribution:** required credit, links, button, licence notice and brand assets for each
   surface, with advance approval of those surfaces under clauses 2.7 and 7.1.
9. **Deletion and change:** correction and takedown propagation with deadlines, user-deletion
   handling, backup expiry, a wind-down period, proof of deletion, and no material change by
   posting or continued use alone.
10. **Cost and risk:** fees, revenue share, minimums, rate upgrades, audit, publicity,
    liability, indemnity, warranties of provenance and governing law.

The signed terms reopen the decision; they do not make it. A GO also needs operator acceptance
of those terms and a new, bounded engineering decision, recorded as an amendment to or
supersession of this ADR, covering identity matching, provenance separation, a deletable store
for Last.fm-derived data, and attribution. That decision takes the measurement into account.
Only a GO there allows replanning into implementation work.

A permission limited to noncommercial use would not by itself reopen production use. The
rationale above would still apply to any GrooveMap use that has not been shown to be
noncommercial.

### Engineering prerequisites for a later GO

None of these is approved or filed. The fit spike's
[identity and schema prerequisites](../spikes/gm-design-rjjo-lastfm-fit.md#missing-identity-and-schema-prerequisites)
give the detail, against [ADR 0009](0009-native-identity-and-provider-aliases.md).

| # | Prerequisite |
| --- | --- |
| P1 | A vocabulary decision to add `lastfm` as a provider, and a stable external id to alias. None is known, and a name or URL must not be assumed stable. |
| P2 | An alias holding a Last.fm identifier has the same deletion path as other Last.fm data. A MusicBrainz id taken from a Last.fm response is never written as a `musicbrainz` alias with source `catalog`. A matcher's proposal is evidence, not an assertion. |
| P3 | A recording kind, and its relation to artifacts, before any track signal is stored. |
| P4 | A separate, deletable, provider-scoped store for tags, scored edges and counts, kept out of CC0 catalog fields, catalog relationships in the graph, exports and public responses unless the agreement allows them. Deletion also reaches caches, embeddings, backups and everything derived. |
| P5 | Provenance on every stored and derived value, accounting against the agreed storage allowance, and expiry driven by cache headers. No change or deletion feed may be assumed. |
| P6 | An attribution and link surface everywhere the data shows. |
| P7 | For any user data, a separate privacy, consent and deletion decision that also meets [ADR 0010](0010-first-party-events-consent-and-deletion.md). |

## Unresolved operator decisions

None of these blocks the NO-GO. Without an answer, the NO-GO stands. No outreach is authorized.

| # | Question | State |
| --- | --- | --- |
| Q1 | Is Last.fm worth pursuing at all? A yes replaces the 2026-11-30 decision to make no API use. | Open |
| Q2 | May anyone contact `partners@last.fm`, and if so who? Should the request ask for evaluation permission, production terms or both? | Open. Nothing has been sent |
| Q3 | Which legal entity would sign, and which hosted, commercial-license and self-hosted deployments and commercial plans should the request describe? | Open |
| Q4 | Should the request include owner-initiated history import, or exclude all user data? | Open |
| Q5 | Who obtains legal review of the commercial boundary, clause 2.3's condition for licensees outside the European Economic Area, and the interaction with AGPL and commercial licensing? | Open |
| Q6 | If Last.fm offers permission or terms, will you accept them and the account terms, including price, deletion on termination and indemnity? Who holds the key? | Cannot be answered until terms exist. The account creation text was not read |
| Q7 | Before any permitted sample: do you confirm thresholds G0 and T1 to T8, and should ListenBrainz be added as a comparison? Any change is dated before the first request, and none is made after a result is seen. | Open. The thresholds are proposals and were never evaluated |

The rights spike also leaves factual
[unknowns](../spikes/gm-design-0lwb-lastfm-rights.md#unknowns), among them how the cap counts
copies and installations, self-hosting and key ownership, cache headers and rate limits, the
licence of biography text, and current brand guidelines. A request or review under stage 1 or 2
must settle those that the planned use depends on.

## Ownership

| Concern | Owner |
| --- | --- |
| This record, the provider licensing survey, and noticing a reason to revisit | `design` |
| Q1 to Q7, any outreach, any account, key, purchase or agreement | The operator |
| Implementation | No repository. No work is filed |

The fit spike's
[repository ownership table](../spikes/gm-design-rjjo-lastfm-fit.md#repository-ownership)
suggests owners for a later GO, including a source-owned acquisition repository that is neither
approved nor provisioned. This record assigns none of that work.

## Consequences

- The epic `gm-design-xc87` can close on this NO-GO (defer). A later reopening is new planning
  work that cites this record.
- GrooveMap takes on no Last.fm dependency, credential, fee, deletion duty or attribution duty.
- Whether Last.fm would add useful tags, similarity or popularity signals stays unknown.
- Last.fm can change its terms. A change does not by itself reverse this decision, and anyone
  revisiting it must not assume the spikes' reading is still current.
