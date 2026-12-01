# ADR 0024: TheAudioDB is not ingested

- Status: Accepted, 2026-11-30. Verdict: **NO-GO**
- Decision bead: `gm-design-k1gf`, epic `gm-design-zw2d`

This record applies an engineering reading of published terms. It is not legal advice.

## Context

GrooveMap evaluated TheAudioDB as a source of biographies, artist metadata, and artist and
release artwork. Two spike records are the whole evidence for this decision:

- [TheAudioDB acquisition and reuse boundaries](../spikes/gm-design-7vqn-theaudiodb-rights.md)
  (`gm-design-7vqn`), the **rights spike**. Verdict: NO-GO for ingesting TheAudioDB content for
  serving or redistribution on the published terms, with or without an ordinary subscription.
- [TheAudioDB coverage and identity fit](../spikes/gm-design-j57h-theaudiodb-fit.md)
  (`gm-design-j57h`), the **fit spike**. Status: BLOCKED on access rights. It made no provider
  request and its sample is zero of 1,200 planned. TheAudioDB's coverage, accuracy, freshness
  and incremental value are **unmeasured, not zero**.

On 2026-11-30 the operator decided that the rights spike's evidence is merged with its
[fetch disclosure](../spikes/gm-design-7vqn-theaudiodb-rights.md#method), and that the
measurement is recorded as blocked, with no provider requests. In summary, the disclosure says
that the rights spike read documentation, policy, pricing and specification pages and
`robots.txt` with plain `GET` requests. It created no account, used no API key, called no API
data endpoint and downloaded no image. The terms say that using the website is agreement to
them, and reading them was a website visit.

No request of any kind went to TheAudioDB to write this record. Every statement here about the
provider comes from the two spikes and carries the rights spike's retrieval date, 2026-12-01 UTC
(2026-11-30 US Pacific), and its limits. Nothing was re-checked.

## Decision

**NO-GO.** GrooveMap does not integrate TheAudioDB. No implementation work is planned or filed,
and there is no bounded first integration or implementation replan.

The question was whether measured value and permitted usage justify an integration. A GO needs
both.

| Test | Result | Basis |
| --- | --- | --- |
| Permitted usage | **Not established** for what an integration depends on. | Rights spike, "Verdict" and "Boundary by data category" |
| Measured value | **No result**, for or against. Gate G0 (rights) is not met, and G1 to G5 were not evaluated. | Fit spike, "Results" and "Verdict" |

Each result is enough on its own to withhold a GO. A coverage result alone would not change the
verdict, because it could not supply the missing rights.

### Rationale

The provider does not forbid integration. Its terms allow an API user to scrape, copy and modify
content returned by official endpoints, and allow paid users to develop apps and services within
the rate limit. The decision is NO-GO because the published terms do not establish what
GrooveMap's use depends on:

1. **Serving.** No clause grants redistribution, and the terms bar reselling the API "in any way"
   without specific permission. "Resell" is not defined, so serving provider content through
   GrooveMap's own API is not established.
2. **Retention.** No cache period, refresh interval, deletion duty, or rule for stored content
   after cancellation or takedown is stated. Silence is not permission.
3. **Images and long texts.** The official statements on image rights do not agree. The
   `strCreativeCommons` flag that the terms mention is absent from the other sources the rights
   spike read. No documented field gives a text's author, source or licence, and the terms leave
   third-party clearance to the API user.
4. **Self-hosting and recipients.** The sources do not say what one subscription covers, or what
   self-hosted operators and bulk recipients may do.

An ordinary subscription answers none of these. Separately, the identity vocabulary has no
TheAudioDB alias provider, and no assertion, provenance or purge design exists for its values.
The fit spike records these as prerequisites to an integration.

This is not a finding that TheAudioDB has poor coverage or poor identity fit, or that it would
refuse a written permission.

### What GrooveMap does instead

Nothing new replaces this integration. This record adds no provider, data source, product surface
or work item.

- Catalog ingestion stays with the source-owned producers of
  [ADR 0005](0005-source-owned-catalog-ingestion.md) for Discogs and MusicBrainz.
- GrooveMap gains no TheAudioDB biographies, artist metadata or artwork. That is an accepted gap
  of unmeasured size.
- Nothing stands in for TheAudioDB content: no website scraping, third-party copy, constructed
  sample or estimated coverage figure.
- This record selects no other source of biographies or artwork and decides nothing about any
  other candidate provider.

### Allowed data and use scope

This table is what GrooveMap allows itself. A "No" is not a claim that the provider's terms
prohibit the activity: the terms permit some lookups, copying and modification, as the rights
spike records.

| Activity | Allowed under this decision |
| --- | --- |
| Request data from the API on any tier or key, including the published test key, a lookup or a measurement sample | No |
| Scrape the website, download images, or obtain a third-party copy of the content | No |
| Store or cache provider content | No |
| Derive from it: matches, aliases, statistics, mappings, embeddings, recommendations or models | No |
| Display, link to its images, redistribute, proxy, export or charge for its content, in any API or app | No |
| Send GrooveMap user data to TheAudioDB | No |
| Add a connector, API field, `theaudiodb` alias provider, event contract or schema for it | No |
| Create an account, accept consent for API use, buy a subscription or hold a key | No |
| Contact the provider | Not authorized here; operator question O1 |
| Keep GrooveMap's own research records that cite the published pages, with short, attributed quotes from the provider's terms | Yes, by operator decision |

This record does not review data GrooveMap already receives from other sources. Neither spike
reports an inspection of sibling repository code or deployed data.

### Costs

| Item | Cost | Basis |
| --- | --- | --- |
| This decision | No fee, no provider request, no stored provider content, no infrastructure | This record |
| The two spikes | No purchase. The rights spike made the page reads in its disclosure; the fit spike made no request | Both spikes |
| Free tier | €0 per month; 30 requests per minute; no app-store publication; many methods capped, often at one result. The rights spike judged the caps unfit for catalog-scale enrichment | Rights spike, "Access, cost, and rate limits" |
| Paid tiers, none bought | Premium €8 per month on the pricing page ($8 in the API guide), 100 requests per minute. Small Business €20 per month, 120 per minute. Lifetime $295 individual and $999 business, with unstated terms. No paid tier is shown to cover GrooveMap's use | Rights spike, "Access, cost, and rate limits" |
| Written permission | Unknown. No question was sent and no price for it is known | Rights spike, "Open operator questions" |
| Measurement, only if approved | 1,200 lookups per pass and 2,400 with the repeat at least 30 days later, before retries or name fallback; at least 80 minutes per pass at 15 per minute; plus an audit of 200 matches per entity class, hours not estimated. A paid run costs at least the tier's price | Fit spike, "Sample design" and "Resource estimates" |
| Refresh in production | No count of held records exists. As a scaling unit, one million records at one request each take 23.1 days at 30 per minute, 6.9 at 100 and 5.8 at 120. Storage, bandwidth and image volume are not estimated. The limits are not offers of sustained throughput | Fit spike, "Resource estimates" |

## Reopening this provider

Measuring and serving need different permissions. Neither can be replaced by buying a
subscription.

### The licence that reopens the decision

This decision is reopened only by **a written permission from TheAudioDB, or revised published
terms**, that answers at least questions P1, P2, P4, P6 and P9 below. The answers must also
permit the intended use: an answer that refuses it, or leaves it unclear, keeps the NO-GO. The
About page's Creative Commons statement, taken alone, is not such a licence.

The questions are quoted from the rights spike, with its numbers. **None has been sent.**

| # | Question for the provider, to be answered in writing | Needed for |
| --- | --- | --- |
| P1 | "May a commercial, publicly reachable service show returned metadata to its users and return it from its own API? Where is the line to "reselling our API"?" | Reopening |
| P2 | "May content be stored persistently? For how long, with what refresh interval, and must it be deleted on cancellation?" | Reopening |
| P3 | "May bulk extracts, backups restored by others, or public datasets include it?" | Any export, dataset or backup that reaches others |
| P4 | "Which licence, by name and version, applies to user-created text and artwork? Does the About page statement bind API reuse, and how does it fit the paid-use and attribution conditions?" | Reopening |
| P5 | "Is `strCreativeCommons` still returned? Which images and values does it cover, and what is the rule for album, track, and label art?" | Any artwork |
| P6 | "What are the sources and licences of biographies, descriptions, reviews, lyrics, charts, and play counts?" | Reopening |
| P7 | "May images be copied, resized, and served from GrooveMap's storage, or only linked?" | Any artwork |
| P8 | "How are takedowns and corrections communicated to API users?" | Detecting removals |
| P9 | "Does one subscription cover an organization and its app-store apps? What must self-hosted operators obtain?" | Reopening |
| P10 | "Are matching, embeddings, recommendation features, and model training on returned content allowed, and who may use the outputs?" | Any such derived use |
| P11 | "Which tier is needed for MusicBrainz-ID lookups and for app-store publication?" | Choosing a tier and running the MBID-keyed measurement |
| P12 | "Is any sustained or catalog-scale rate, bulk delivery, or availability commitment on offer?" | Sizing acquisition and refresh |

Meeting the minimum does not clear a use whose own question is unanswered. The use stays
excluded. Biographies, artist metadata and artwork were all subjects of this evaluation, so the
fit spike records that they also depend on P5 and P7 and, for removals, P8.

### The questions for the operator

| # | Question | State on 2026-11-30 |
| --- | --- | --- |
| O1 | Does the value case justify putting P1 to P12, or at least P1, P2, P4, P6 and P9, to TheAudioDB? If so, who asks, and as whom? The About page gives an email address for removal requests and queries. | Open. No outreach is authorized. |
| O2 | Will you reverse the block on measuring, and by which access path: the published free test key, for a bounded, non-published run (rights spike operator decision 1)? | The operator decided to record the measurement as blocked, with no provider requests. |
| O3 | Is any paid tier approved, which one, and under whose identity and payment details (rights spike operator decision 2)? Lifetime terms are not shown. | Open. No purchase is authorized. |
| O4 | Is legal review required before any provider content reaches a GrooveMap user (rights spike operator decision 3)? | Open. |

None of these blocks the NO-GO. Without an answer, the NO-GO stands.

### What a reopening does, in order

1. A measurement may be approved on its own through O2 or O3. It needs the access path named, an
   answer to O4 on whether review is needed first, confirmation that the tier supports the
   protocol (P11), and a fresh reading of the terms before the first request. Whoever holds the
   key accepts the terms. It follows the fit spike's protocol and the rights spike's
   recommendation 3: official JSON endpoints only, well below the rate limit, no scraping, no
   image downloads, raw responses kept out of Git and deleted afterwards, the key kept out of
   logs, traces and committed files, and only aggregate counts published. It sends catalog
   identifiers or names, never user data.
2. **A measurement alone cannot produce a GO.** Without a permission, no field counts toward the
   incremental-value gate, because gate G4 treats unclear rights as zero.
3. The fit spike's thresholds G0 to G5 are proposals. This record does not ratify or change them.
   Any change must be made before a run starts, and the results go in a dated addition to the fit
   spike without presenting its present record as a measurement.
4. A permission reopens the evaluation. It is not a GO. The terms are read again, and a new
   decision amends or supersedes this one. Only a GO there leads to implementation planning.

The rights spike's recommendation 4 would then bound the first scope, within what the permission
names: ID-keyed enrichment that is never canonical identity
([ADR 0009](0009-native-identity-and-provider-aliases.md)); factual fields first, without lyrics,
biographies, descriptions, reviews, video and chart data, external play counts or images until
each is cleared; per-value provenance that supports purging one record or the whole provider;
exclusion from bulk exports, public datasets, embeddings and model training unless named; a
visible source credit with a link; preserved notices; and a stated refresh, removal, takedown and
purge path. This is a proposal for that later decision, not an approved integration.

## Ownership and prerequisites

| Concern | Owner |
| --- | --- |
| This record, the provider licensing survey and the identity vocabulary | `design` |
| O1 to O4, any outreach, acceptance, key or purchase | The operator |
| Implementation | No repository. No work is filed |

For a later GO only, the fit spike's
[repository ownership proposal](../spikes/gm-design-j57h-theaudiodb-fit.md#repository-ownership)
puts acquisition on a source-owned producer following ADR 0005, which would need its own
decision and repository; persistence and purge on `database-schema`; loading on a consumer
decided with the producer; serving, attribution and export exclusion on `catalog-api`; and the
visible credit on each application that shows the content. This record assigns none of that work
and provisions nothing.

Before any integration, a GO would also need the fit spike's
[identity and schema prerequisites](../spikes/gm-design-j57h-theaudiodb-fit.md#missing-identity-and-schema-prerequisites):
a TheAudioDB alias provider with an ADR 0009 amendment, assertion rules, field-level provenance,
and exclusion from exports and models. An album record would attach to a release group's `master`
item, never to a release or artifact as edition evidence. Recordings and labels are out of the
proposed scope.

## Consequences

- Epic `gm-design-zw2d` can close on this NO-GO. A reopening is new planning work that cites this
  record.
- GrooveMap takes on no TheAudioDB dependency, credential, fee or attribution duty.
- Whether TheAudioDB would add useful, accurate or current data stays unknown.
- A change to the provider's terms does not by itself reverse this decision, and a later reader
  must not assume the spikes' reading is still current.
