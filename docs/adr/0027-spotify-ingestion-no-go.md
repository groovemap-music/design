# ADR 0027: No Spotify ingestion (NO-GO)

- Status: Accepted, 2026-11-30
- Decision bead: `gm-design-ygrd` (epic `gm-design-gju5`)

## Context

GrooveMap evaluated Spotify as a targeted service integration, not a bulk catalog mirror:
Streaming links, catalog identifier matching and service-specific availability. Two spikes are
the whole evidence about Spotify for this record:

- [Spotify acquisition and reuse boundaries](../spikes/gm-design-n66m-spotify-rights.md)
  (`gm-design-n66m`), the **rights spike**. Verdict: NO-GO for acquiring Spotify data into
  GrooveMap under the public developer terms it reviewed. It does not decide whether GrooveMap
  may show Spotify links that it gets from another source.
- [Spotify coverage and identity fit](../spikes/gm-design-ck64-spotify-fit.md)
  (`gm-design-ck64`), the **fit spike**. Status: BLOCKED on access rights. Nothing was measured.
  Its NO-GO follows from the rights verdict and says nothing about whether Spotify's coverage,
  match accuracy or freshness is good or poor.

On 2026-11-30 the operator decided that the rights spike's evidence is merged with its
[retrieval disclosure](../spikes/gm-design-n66m-spotify-rights.md#how-the-pages-were-retrieved-and-two-problems-with-it),
that the measurement is recorded as blocked with no provider requests, and that short,
attributed quotes from provider terms may stay in this repository. That disclosure reports two
problems: the scripted page requests may not have been permitted under Spotify's User
Guidelines, and one page that `robots.txt` excludes was requested and then deleted unread. An
AI agent did that research, and it asks for a person to re-verify the quoted clauses in a
browser. This record has no evidence that anyone has.

No request of any kind went to Spotify to write this record. Every statement here about
Spotify comes from the two spikes and carries their evidence date (2026-11-30 US Pacific,
2026-12-01 UTC) and limits; the fit spike did not re-verify the rights spike. Words quoted from
Spotify are attributed to their source and copied as the rights spike quotes them. This is an
engineering reading of public terms, not legal advice.

## Decision

**NO-GO.** GrooveMap does not add Spotify as a data provider. No ingestion, loader,
enrichment, matching or schema work is planned or filed, `spotify` stays out of the closed
[identity vocabulary](../../taxonomy/identity/README.md), and no bounded first integration
exists. This epic is not replanned.

The question was whether measured value and permitted usage justify an integration.

| Test | Result | Basis |
| --- | --- | --- |
| Permitted usage | **Fails.** No path was established that lets GrooveMap acquire, keep and use the data. | Rights spike, "Evidence" and "Verdict" |
| Measured value | **No result**, for or against. | Fit spike, "Measurement results" |

Permitted usage decides it. The missing measurement is not weighed for or against Spotify's
data quality, and a good result could not by itself make a use permitted.

| Path | Result |
| --- | --- |
| Bulk catalog mirror | NO-GO |
| Stored enrichment or identifier matching, such as ISRC or UPC lookup into `provider_aliases` | NO-GO |
| Targeted live Web API integration for links or availability | NO-GO on current terms |
| Audio features, audio analysis, recommendations | NO-GO; closed to new Web API uses |
| Coverage or fit measurement against the Web API | Blocked |
| Spotify links obtained from another source | **Not decided** (Q3) |

### Rationale

- **Combining services.** Developer Policy III says "Do not create any product or service which
  is integrated with streams or content from another service". Joining content from several
  services is GrooveMap's purpose, so this reaches even a targeted live lookup. What the clause
  covers is something only Spotify can say.
- **Retention.** Developer Terms IV limits storage, compilations and databases of Spotify
  Content to what is "strictly necessary" to operate the application, and bars indefinite
  storage. The terms give no test for that. A catalog or `provider_aliases` rows with validity
  history is a retained compilation. The rights spike found no carve-out for Spotify IDs, URIs,
  URLs or factual identifiers. Termination requires deleting all Spotify Content.
- **Analysis and AI.** Developer Policy III says "Do not analyze the Spotify Content or the
  Spotify Service for any purpose". It and Developer Terms IV bar ingesting Spotify Content into
  a machine-learning or AI model. This reaches graph analytics, embeddings, `mcp-server`
  responses, model-assisted matching or review, and the measurement itself.
- **Redistribution.** Metadata and art may not be offered "as a standalone service or product"
  (Developer Policy II), Spotify Content may not be sold (Developer Terms V), and transfer to
  other services is narrowly limited. This reaches a public or paid `catalog-api` and exports
  that return Spotify fields. Derived data has no grant: the rights spike found no right to
  create it.
- **No production access path.** Spotify's developer access post of 6 February 2026 says
  Development Mode "should not be relied on as a foundation for building or scaling a
  business"; the mode also needs an app owner with Premium and
  allows five allowlisted users. Extended quota mode is for organizations only, and the listed
  criteria include a registered business, a launched service and at least 250k monthly active
  users. Nothing the spikes held shows GrooveMap qualifies, and approval is discretionary. No
  bulk path appeared in the pages read, which is not proof that no partner feed exists.
- **Commercial use is not established.** The policy allows limited commercial use of
  non-streaming applications, but the rights spike found it unreconciled with the "private
  personal use" wording of Developer Terms III, which take precedence.
- An account, a Premium subscription, a key or a passed quota review would not change this.
  Passing app review alone would not grant the missing rights.

The verdict covers the public terms the rights spike read, which for the Terms of Use were the
US terms only. It does not find that Spotify would refuse a written agreement.

### What GrooveMap does instead

Nothing new replaces this integration. This record adds no provider, data source, product
surface or work item.

- Catalog ingestion stays with the sources and owners that
  [ADR 0005](0005-source-owned-catalog-ingestion.md) sets for Discogs and MusicBrainz.
- GrooveMap therefore gains no Spotify-derived streaming links, identifier matches,
  availability or metadata. That is an accepted gap of unmeasured size.
- Nothing stands in for Spotify data: no scraping, third-party Spotify dump, public test key,
  personal account, user data or invented figure.
- **Links from another source are neither approved nor rejected.** The rights spike
  recommends that, if Streaming links are still wanted, they be evaluated under the
  MusicBrainz or Wikidata provider work, from that source's licensed data: a plain outbound
  link with no Spotify metadata, art, API call, widget or logo, keeping the source's
  provenance. A CC0 licence on the source does not settle Spotify's trademark or linking
  terms, so this stays gated on Q3. This record assigns and files none of it.
- A count of Spotify URL relationships in MusicBrainz core data was **not run** and is not
  authorized here. It would measure MusicBrainz's links, not Spotify's catalog, availability or
  correctness, and it also waits for Q3.
- Embeds and oEmbed are a display feature, not a way to acquire catalog data. This record
  approves no embed or widget.
- The Spotify row of the
  [provider licensing review](../research/provider-licensing.md) says to treat Spotify as "a
  constrained service integration". For GrooveMap, this record is the narrower and later
  result: the public terms permit some applications, but no path was established for this one.

### Allowed data and use scope

| Activity | Allowed under this decision |
| --- | --- |
| Acquire Spotify data through the Web API, a feed, a dump, scraping or a third-party copy, including a single lookup or a measurement sample | No |
| Store or cache it, including IDs, URIs, URLs, identifiers and cover art obtained from Spotify | No |
| Derive from it: matches, availability history, statistics, models or embeddings | No |
| Display, redistribute, proxy or charge for it, including through embeds, artwork and previews | No |
| Ingest Spotify user data, playlists or listening history | No |
| Add a Spotify provider to the identity vocabulary, an event contract or a schema | No |
| Create an account, accept the Developer Terms, buy Premium, or create client IDs or keys for GrooveMap | No |
| Contact Spotify about permission | Not authorized here (Q4) |
| Publish Spotify links taken from MusicBrainz or Wikidata, or name Spotify beside other services | Not decided here (Q3) |
| Keep GrooveMap's research records, with short attributed quotes from Spotify's terms | Yes, per the operator's 2026-11-30 decision |
| Scripted or AI-agent access to Spotify pages in later research | Not cleared (Q1). The rights spike recommends avoiding it until it is |

This record does not review data GrooveMap already receives from other sources. The spikes
inspected no account and no deployed data.

### Costs

| Item | Cost | Basis |
| --- | --- | --- |
| This decision | No fee, no Spotify request, no stored Spotify data, no infrastructure | This record |
| Spikes | No purchase and no account. The rights spike retrieved public pages as its disclosure describes; the fit spike made no request | Both spikes |
| API fee | No per-call or licence fee was found. That does not promise free commercial use | Rights spike, "Cost and approval" |
| Development Mode, not obtained | Needs a paid Premium subscription for the app owner; price not checked | Rights spike |
| Extended access | No published fee or guaranteed timeline; app review can take up to six weeks | Rights spike |
| Separate agreement | Terms, price and availability are not published | Rights spike |
| Compliance work | Not estimated: attribution, user agreement, privacy policy, refresh and purge into caches, backups and derived data, isolation, security and incident reporting | Rights spike |
| Measurement, only if permitted | Arithmetic on a design for 1,200 releases, before retries: 1,200 to 7,200 primary-market requests, up to 4,800 more for four other markets, up to 6,000 for the 30-day re-check, and up to 80 person-hours of review. Elapsed time is unknown because no numeric rate limit is published | Fit spike, "Resource estimates" |
| Production requests, storage and refresh | No production estimate exists; storage and compute were not estimated | Fit spike |

## Reopening this provider

One of two events reopens it:

- **Written permission from Spotify.** The rights spike identifies a signed "Separate
  Agreement" (Developer Terms IX) as what can supersede the Developer Agreement.
- **A material change to the public terms** that removes the blocking clauses.

For the integration verdict to change, written permission must cover at least:

1. combining Spotify data with other providers' content in one product, including side-by-side
   display;
2. retention: which values may be kept, including IDs, links and match results, for how long,
   and how they are deleted, including from backups, derived tables and data already served;
3. redistribution through GrooveMap's API, and the position on exports;
4. the analytic and AI uses: matching, graph analytics, embeddings and `mcp-server` responses.

An integration also needs a settled answer on commercial use, the markets covered,
attribution, and an access path with its eligibility, endpoints, fields and quota.

To run the measurement, the permission or changed terms must **also** allow or state:

5. analyzing Spotify Content to measure coverage, match accuracy, ambiguity and change;
6. automated lookups by UPC, EAN and text in the named markets, within a stated quota;
7. combining the results with other providers' catalog data;
8. keeping IDs, links, match outcomes and provenance, with a maximum age and a deletion rule
   that includes backups;
9. publishing aggregate results in this public repository;
10. who may handle the data, including whether AI agents or tools may. Without express
    permission, only people handle it;
11. an access path with its eligibility, endpoints and fields.

Permission limited to the measurement unblocks only the measurement.

Neither event is a GO. Each only returns the work to planning, in this order:

1. Settle Q4 (for the permission route), then Q1 and Q5, then supply the facts in Q2.
2. Have legal review confirm that the permission or changed terms cover the items above.
3. Review terms and endpoints again in a new, dated spike, by whatever method Q1 allows.
4. Obtain only the account, subscription and credentials the permission or terms require, each
   approved by the operator.
5. Settle Q6, close the fit spike's
   [identity and schema prerequisites](../spikes/gm-design-ck64-spotify-fit.md#missing-identity-and-schema-prerequisites)
   as far as the planned use needs them, pin the frame, and only then draw the sample.
6. Record a new decision that amends or supersedes this one. Only a GO there allows
   implementation planning, and it would cover a targeted integration, not a bulk mirror.

Any reopened integration should be planned with isolated Spotify-provenance storage,
exclusion from every use the permission does not cover (MCP responses, embeddings, analytics,
exports and the public API), tested purge, and attribution and link-back components.

## Unresolved operator decisions

None of these blocks the NO-GO. Without an answer, the NO-GO stands. Q1 to Q5 are the rights
spike's open questions 1 to 5.

| # | Question | State |
| --- | --- | --- |
| Q1 | Before anyone relies on the rights spike to reopen this provider, must a person re-verify its quoted clauses in a browser? Should later research against Spotify avoid scripted or AI-agent access to its pages altogether? (The rights spike recommends yes until cleared.) | Partly decided. On 2026-11-30 the evidence was merged with its disclosure, and short attributed quotes may stay. No answer on a browser re-verification or on later access is recorded. |
| Q2 | Is there a registered organization, a launched service, and a monthly-active-user figure near 250k? | Open. No evidence of any of them was held. |
| Q3 | May GrooveMap publish `open.spotify.com` links from MusicBrainz or Wikidata, and name Spotify in text next to other services? The User Guidelines list "linking to" Spotify's Services and content among uses that must be expressly permitted by the agreements or by law. Will you obtain legal review of this? | Open. It governs only link display and the MusicBrainz count. Answering it does not reopen the Web API verdict or unblock the measurement. |
| Q4 | Do you ever want to ask Spotify for a separate agreement covering items 1 to 11 above? If so, who asks? | Open. The epic excludes external outreach, none was made, and no agent may start it. |
| Q5 | Has anyone already accepted the Developer Terms for GrooveMap? | Open. No account was checked. |
| Q6 | Before any permitted sample: do you accept or change the proposed thresholds G1 to G6, the primary market US and the availability markets GB, DE, JP and BR? | Open. Thresholds were never evaluated. Changing one after results are seen makes that run exploratory. |
| Q7 | If Spotify offers terms, will you accept their price, quota and eligibility conditions, the attribution and placement rules, and a provable purge on termination? | Cannot be answered until terms exist. |

## Ownership

| Concern | Owner |
| --- | --- |
| This record, the provider licensing review, and noticing a reason to revisit | `design` |
| Q1 to Q7, any outreach, any account, purchase or agreement | The operator |
| Implementation | No repository. No work is filed |

The fit spike's
[repository ownership table](../spikes/gm-design-ck64-spotify-fit.md#repository-ownership)
proposes owners for a later GO and proposes no `spotify-ingestion` repository. A new decision
record would have to confirm them. This record assigns none of that work.

## Consequences

- The epic `gm-design-gju5` can close on this NO-GO. A later reopening is new planning work
  that cites this record.
- GrooveMap takes on no Spotify dependency, credential, subscription, deletion duty or
  attribution duty through this decision.
- Whether Spotify would add useful links or matches stays unknown.
- Spotify can change its terms. A change does not by itself reverse this decision, and anyone
  revisiting it must not assume the spikes' reading is still current.
