# ADR 0026: No SecondHandSongs ingestion (NO-GO)

- Status: Accepted, 2026-11-30
- Decision bead: `gm-design-q9y0` (epic `gm-design-qelw`)

## Context

GrooveMap evaluated SecondHandSongs as a source of musical works, performances and the
original, cover, adaptation and work-to-performance relations between them. A work, a
performance or recording, and a release are different things, and this record keeps them apart.
Two spikes are the whole evidence about SecondHandSongs for this record:

- [SecondHandSongs acquisition and reuse boundaries](../spikes/gm-design-ftwk-secondhandsongs-rights.md)
  (`gm-design-ftwk`), the **rights spike**. Verdict: NO-GO. GrooveMap has no permitted way to
  acquire, store, display, redistribute or commercially use the data today.
- [SecondHandSongs coverage and identity fit](../spikes/gm-design-kbki-secondhandsongs-fit.md)
  (`gm-design-kbki`), the **fit spike**. Verdict: NO-GO, blocked on access rights. Zero of 350
  planned units were sampled. Coverage, match precision, ambiguity, incremental value and
  freshness are **not measured**.

On 2026-11-30 the operator decided that the rights spike's evidence is merged with its
disclosure of what was fetched, and that the measurement is recorded as blocked, with no
requests to the provider. The disclosure is in the rights spike's
[Method](../spikes/gm-design-ftwk-secondhandsongs-rights.md#method). It records three scripted
requests to the provider's site, sent before the terms had been read: `robots.txt` answered,
and the API and terms pages returned a Cloudflare challenge that nothing tried to pass. No
further request went to the provider. The other provider pages were read as Internet Archive
captures, and the SHS-100K repository's licence, readme, metadata and file listing were read on
GitHub. No data API call was made, no key was used, and no catalog record or dataset file was
retrieved.

No request of any kind went to the provider to write this record, and nobody was contacted.
Every statement here about SecondHandSongs comes from the two spikes. The evidence date is
2026-12-01 UTC (2026-11-30 US Pacific). An archived capture shows a page on its capture date
only: the terms capture relied on is dated 2026-11-05, and the other pages have their own,
mostly older, dates. Section numbers refer to those archived Terms of Service; E-numbers refer
to the rights spike's evidence sections. This is an engineering reading of published terms for
a product decision, not legal advice.

## Decision

**NO-GO.** GrooveMap does not ingest SecondHandSongs data or integrate SecondHandSongs as a
provider. No implementation work is planned or filed, there is no bounded first integration,
and the epic is not replanned.

The question was whether measured value and permitted usage justify an integration.

| Test | Result | Basis |
| --- | --- | --- |
| Permitted usage | **No permitted path.** No authorization or commercial licence exists, and none has been requested. | Rights spike, [Verdict](../spikes/gm-design-ftwk-secondhandsongs-rights.md#verdict) |
| Measured value | **No result**, for or against. Nothing was sampled, and no value threshold was tested. | Fit spike, [Evidence](../spikes/gm-design-kbki-secondhandsongs-fit.md#evidence) |

Permitted usage decides it. A value result, however good, could not supply the missing rights.
This record must not be cited as evidence that SecondHandSongs covers too little, matches
poorly or adds nothing.

### Rationale

- GrooveMap is outside the private-use allowance whether or not anyone pays: it is a public
  project with public tools, and it offers a commercial licence
  ([ADR 0003](0003-agpl-commercial-licensing.md)). It is not an accredited degree-granting
  institution. The applicable tier is a commercial licence, with written authorization before
  any retrieval (E4). No commercial price is published.
- Retrieval by a maintainer or an agent to evaluate the data for GrooveMap should be treated
  the same way. The rights spike marks this as its own inference, which the provider has not
  confirmed (E4).
- Scripted access to the website is barred and website data retrieval is not permitted. The
  API is the required route, and using it does not remove the approval requirement. That a
  keyless call is technically possible does not permit it (E2 to E4).
- The API licence page, captured before the current data-access terms, states CC BY-NC 4.0.
  It conflicts with those terms, which text prevails is unknown, and it would give no
  commercial path in any case (E5). The SHS-100K dataset is non-commercial only, and it is a
  popularity-filtered sample with no releases, credits or described adaptation relations (E6).
- The terms bar use of the service's data to train, develop or improve machine learning or
  large language models or recommendation engines, with no stated exception for a licensee.
  GrooveMap serves recommendations and stores
  [catalog embeddings](0013-pgvector-catalog-embeddings.md) (E7).
- Redistribution, retention, update, deletion, derived-data and price terms are unpublished or
  unknown. A missing duty is not a permission (E9).

This is a rights blocker, not a finding about the data's quality. It does not find that the
provider would refuse a written agreement.

### What GrooveMap does instead

**Nothing replaces this integration.** This record adds no provider, data source, schema,
product surface or work item.

- Catalog ingestion stays with the source-owned producers of
  [ADR 0005](0005-source-owned-catalog-ingestion.md) for Discogs and MusicBrainz, each under
  its own terms (see [provider licensing](../research/provider-licensing.md)).
- GrooveMap gains no work or performance identity and no original, cover or adaptation
  relations from this decision. Works and recordings stay undecided native kinds in
  [ADR 0009](0009-native-identity-and-provider-aliases.md). The gap is accepted, and its size
  against this provider is unmeasured.
- Nothing stands in for the provider's data: no website collection, keyless or keyed API
  sample, SHS-100K download, human-copied records, third-party copy or invented figure.
- The fit spike names MusicBrainz work and recording relationships, from a pinned dump with
  field licences confirmed, as the stricter baseline for a later measurement. This record
  neither approves nor rejects them, or any other independent source, as a way to provide
  these relations. That would be separate work, which only the operator should ask for.

### Allowed data and use scope

| Activity | Allowed under this decision |
| --- | --- |
| Send any request to the provider's website or API by script or agent | No |
| Use an API key, including the published sample key, or call the API without one | No |
| Submit the key-request form, create an account, accept terms, purchase anything or contact the provider | Not authorized; operator decisions O1 and O2 |
| Download SHS-100K for GrooveMap work, or take a copy of provider data from a third party | No |
| Store or cache provider data, including as a test fixture or in a public repository | No |
| Derive from it: matches, identifiers, relations, aggregates, rankings, recommendations, embeddings or model inputs | No |
| Display or redistribute it through GrooveMap's UI, API, MCP tools, exports or shipped data | No |
| Take images, user information or external media links | No |
| Add a client, ingestion job, producer repository, schema value or `secondhandsongs` provider alias | No |
| Keep GrooveMap's own research records about the provider's published terms | Yes. The two merged spikes stay as they are |

The private-use and academic tiers and the CC BY-NC 4.0 statements are not a GrooveMap
allowance. The spikes inspected no deployed data, and this record reviews none that GrooveMap
receives from other sources.

### Costs

| Item | Cost | Basis |
| --- | --- | --- |
| This decision | No fee, provider request, stored provider data or infrastructure | This record |
| Spikes | No payment or purchase. Their requests are described under Context | Both spikes |
| Commercial licence | **Unknown.** Priced case by case; no price published. Fee basis, billing period and volume tiers are unknown | Rights spike, E4 and E9 |
| Academic licence | A small administrative fee of unpublished amount. GrooveMap is not eligible | Rights spike, E4 |
| Premium subscription | Ad-free site use only; it grants no data rights | Rights spike, E4 |
| Breach exposure | Twice the value that would have applied to the volume and type of data retrieved, or more for greater proven damage. How that value is measured is unpublished | Rights spike, E4 and E9 |
| Measurement, only if authorized | At most 2,450 initial requests, plus up to 2,100 for a 30-day re-read, under an assumed cap of 7 requests per unit. At the older keyless limits each pass needs three daily windows; this sizes the job and does not permit keyless use. Human review is about 17.5 hours, plus 3.5 hours for a second review | Fit spike, [Resource estimates](../spikes/gm-design-kbki-secondhandsongs-fit.md#resource-estimates) |
| Response sizes, engineering, full load, storage and refresh | Unknown or not estimable | Fit spike, "Resource estimates" |

## Reopening this provider

Reopening needs written rights from the provider, in two licences with different effects.
Nothing here authorizes asking for either one.

**Not enough to reopen:** a working or sample API key; keyless access; a Premium subscription;
confirmation of the CC BY-NC 4.0 statement alone; an academic licence or the private-use
allowance; SHS-100K under its published licence, or any licence for that dataset alone; a reply that does not grant
the rights below; silence; or a copy from a third party. A change to the published terms does
not reverse this decision by itself, and anyone revisiting it must not assume the spikes'
reading is still current.

### L1: written evaluation authorization (reopens measurement only)

L1 is not a production licence and not a GO. It follows an operator decision, replacing the
2026-11-30 one, that authorizes contact. It must be a written grant that states all of:

1. the licensed legal entity and the term;
2. that evaluation toward a public project with a commercial licence offer is permitted;
3. the allowed endpoints and fields, and rate and daily quota enough for the sample and the
   30-day re-read;
4. an express exception to the scripted and non-human access bar for the authorized API client;
5. local storage for the evaluation, with its deletion date, and reviewer access;
6. publication of aggregate results in this public repository, and whether they survive
   deletion or termination;
7. any use of a model in matching, by name. Without it, matching is deterministic and manually
   reviewed.

Before the first request, check the grant against the fit spike's protocol, fix or date any
change to [gates T0 to T6](../spikes/gm-design-kbki-secondhandsongs-fit.md#decision-thresholds-stated-before-any-evaluation)
and the request cap, and run under a new or reopened bead.

### L2: commercial data licence (required for ingestion or product use)

L2 is a written agreement that settles every row of the third column of
[E9](../spikes/gm-design-ftwk-secondhandsongs-rights.md#e9-duties-and-boundaries):

| E9 topic | L2 must state |
| --- | --- |
| Retrieval | Authorized client and purpose, endpoints and fields, rate and daily quota, initial load volume, and an express exception to the scripted-access bar |
| Local storage and caching | Durable storage and indexing, retention period, and permitted environments including backups |
| Public display and redistribution | GrooveMap surfaces, its API and MCP tools, recipients' reuse rights, and behaviour under AGPL self-hosted deployments |
| Commercial use | Hosted, paid and commercially licensed GrooveMap use, and downstream commercial licensees |
| Attribution | Exact text, link rules, placement, per-record provenance and API pass-through |
| Updates | Refresh interval, change detection and quota for re-reads |
| Deletion and correction | Upstream removals and rights notices with deadlines, purge at termination, and treatment of derived data and backups |
| Derived data and AI | Whether matches, relations and aggregates may be kept and published, with any model or recommendation use named |
| Approval | A written grant naming the legal entity, scope and term |
| Cost | Fee basis, billing period, volume tiers, and how "value" is measured for section 12.2.6 |
| Continuity | Notice period, API stability and exit rights |
| Terms changes | That a later site revision cannot override the agreement |

For recommendations, embeddings and models, L2 must grant the use expressly, or GrooveMap must
keep the data out of those paths and show that it does. The fit spike also requires a delivery
or discovery route for additions, corrections, merges and removals; without one, scope stays a
bounded set of matched objects. Images and user information stay excluded unless expressly
granted.

An L2 licence reopens the decision; it does not make it. A GO also needs operator acceptance of
the terms and price, a measurement that passes its gates, and an amendment to or supersession
of this ADR. Only that GO allows replanning into implementation work.

### Operator questions

None of these blocks the NO-GO. Without an answer, it stands.

| # | Question |
| --- | --- |
| O1 | Should GrooveMap ask SecondHandSongs for a licence at all, and who may make contact? |
| O2 | In whose legal name would it ask, apply or sign? |
| O3 | Do you want legal review, including database rights, before relying on any of the spikes' reading, or on an independent source for the same relations? |
| O4 | Should a request cover evaluation only (L1), or evaluation permission and a commercial licence together (L1 and L2, as the rights spike recommends)? |
| O5 | If no recommendation or model use is granted, will you accept a licence under which the data is demonstrably kept out of similarity features, ranking and its evaluation, embeddings and all other models? |
| O6 | Will you accept the quoted price, the breach clause and the deletion duties? This cannot be answered until terms exist. |
| O7 | Before any authorized retrieval, do you confirm or change gates T1 to T6? T3 and T4 are product judgements; T6 has no numeric threshold. |

### Checks for a person with a browser

These factual unknowns need a person, not a script or agent. Section 3 of the terms treats use
of the site as acceptance of them, so the operator decides whether anyone does this. Reading
must copy no catalog data and must not submit a form.

| # | Question |
| --- | --- |
| B1 | Do the live terms still match the 2026-11-05 capture? |
| B2 | Is the CC BY-NC 4.0 statement still on `page/API/Licence`, and do the live access limits still match the 2025-10-29 capture? |
| B3 | What do `page/API/RateLimits`, `page/API/DataTypes`, `page/API/approved`, `page/API/clients` and the key-request form say? Does the form require accepting further terms or state a fee? |

### Questions for the provider

For use only if O1 authorizes contact. Nothing has been sent.

| # | Question |
| --- | --- |
| S1 | Which text governs where the CC BY-NC 4.0 statement and section 12 of the terms differ, and does the CC licence cover API responses? |
| S2 | Will you authorize a bounded, non-commercial evaluation sample on the L1 conditions, and may its aggregate results be published? |
| S3 | Will you grant public redistribution, and commercial and downstream use, on the L2 conditions, and at what price? |
| S4 | Will you grant any exception to the section 11 recommendation-engine and machine-learning bar? If not, is non-model, non-recommendation use of the data permitted, including derived matches and relations? |
| S5 | Do you confirm that authorized API clients are exempt from the section 11 bar on non-human access? |
| S6 | What are the keyed rate limits, and is there a bulk or incremental delivery path that reports additions, corrections, merges and removals? |
| S7 | What rights, if any, do you grant in images? |

Whether a non-commercial GrooveMap evaluation of SHS-100K is allowed, and whether the
machine-learning bar reaches data obtained from GitHub, are also unknown. Neither answer would
give a commercial path.

### Engineering prerequisites for a later GO

None of these is approved or filed. The fit spike's
[identity and schema prerequisites](../spikes/gm-design-kbki-secondhandsongs-fit.md#missing-identity-and-schema-prerequisites)
give the detail.

| # | Prerequisite |
| --- | --- |
| P1 | An ADR 0009 decision on a native work kind, and on recording and performance identity. A performance is never aliased to a release, nor a work to a master. |
| P2 | A `secondhandsongs` value in the closed provider vocabulary. A heuristic match has alias source `inference` and stays evidence. |
| P3 | Storage for work, performance and adaptation relations with direction, cardinality and source. |
| P4 | A decision on ISWC, and on the reserved, unminted `isrc` namespace. |
| P5 | If MusicBrainz works and recordings are a production baseline or a bridge to the provider, a source for them, with the bridge measured. |
| P6 | Source and licence tagging, per-field provenance naming the grant, attribution pass-through, correction and deletion handling that reaches derived data and backups, and exclusion from model and recommendation inputs unless granted. SecondHandSongs data stays separable from CC0 catalog data. |

## Ownership

| Concern | Owner |
| --- | --- |
| This record, the spikes, the provider licensing survey, and noticing a reason to revisit | `design` |
| O1 to O7, who performs B1 to B3, any outreach, form, account, key, purchase or agreement | The operator |
| Implementation | No repository. No work is filed |

The fit spike's
[repository ownership table](../spikes/gm-design-kbki-secondhandsongs-fit.md#repository-ownership)
proposes owners if a later decision permits the work, including a new source-owned producer
repository that is neither approved nor to be created now. This record assigns none of it.

## Consequences

- The epic `gm-design-qelw` can close on this NO-GO. A later reopening is new planning work
  that cites this record.
- GrooveMap takes on no SecondHandSongs dependency, credential, fee, deletion duty or
  attribution duty.
- Whether SecondHandSongs would add useful works or relations stays unknown.
