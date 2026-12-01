# ADR 0025: No Cover Art Archive ingestion (NO-GO)

- Status: Accepted, 2026-11-30
- Decision bead: `gm-design-lgzy` (epic `gm-design-cr1r`)

## Context

GrooveMap evaluated the Cover Art Archive (CAA) for release and release-group covers, back covers
and booklets. Two spikes are the whole provider evidence for this record:

- [Cover Art Archive acquisition and reuse boundaries](../spikes/gm-design-epff-cover-art-archive-rights.md)
  (`gm-design-epff`), the **rights spike**. Verdict: NO-GO for ingesting, mirroring, server-side
  caching, bundling, redistributing or commercially displaying CAA images, and for deriving data
  from them. The cover-art database tables are also NO-GO for GrooveMap's commercial paths without
  a separate licence.
- [Cover Art Archive coverage and identity fit](../spikes/gm-design-1hm4-cover-art-archive-fit.md)
  (`gm-design-1hm4`), the **fit spike**. Status: BLOCKED on access rights. It executed no sample,
  and CAA's coverage, identity fit and incremental value are **unmeasured, not negative**.

On 2026-11-30 the operator decided that the rights spike's evidence is merged with its
[access-order disclosure](../spikes/gm-design-epff-cover-art-archive-rights.md#access-order-disclosure),
and that the measurement is recorded as blocked, with no provider requests. The disclosure says
that provider pages were fetched before their terms and `robots.txt` had been read, that batch
fetches to `musicbrainz.org` were spaced more closely than its `robots.txt` crawl delay allows,
and that one web service lookup there was on a path that file disallows. The spike's method also discloses that some fetches sent a
contact address that was never confirmed to work. The operator's decision to merge the evidence
grants no permission for further requests.

No request of any kind went to CAA, MusicBrainz, MetaBrainz or the Internet Archive (IA) to write
this record. Every statement here about them comes from the two spikes and carries their evidence
date, 2026-12-01 UTC (2026-11-30 local), and their limits. Nothing was rechecked. It is an
engineering reading of public documents, not legal advice.

[ADR 0003](0003-agpl-commercial-licensing.md) gives GrooveMap a commercial licensing path, so the
intended use cannot be assumed to be noncommercial.

## Decision

**NO-GO.** GrooveMap does not integrate the Cover Art Archive as a data provider. No
implementation work is planned or filed, no bounded first integration exists, and there is no
replan entry.

The question was whether measured value and permitted usage justify an integration.

| Test | Result | Basis |
| --- | --- | --- |
| Permitted usage | **Not established.** No source read grants GrooveMap the rights to acquire, keep, redistribute, commercially display or derive from the images. The rights gate, G0, is not met. | Rights spike, "Evidence" and "Verdict"; fit spike, "Proposed decision thresholds" |
| Measured value | **No result**, for or against. Thresholds T1 to T6 are unconfirmed proposals and none was evaluated. | Fit spike, "What was measured" and "Verdict" |

Permitted usage decides it. The fit spike proposes that a missed rights gate is a NO-GO whatever
the other results, and this record applies that rule: a value result, however good, would not
supply a missing right.

### Rationale

- Every image is stated to be copyrighted by its owner. MusicBrainz's CC0 covers catalog data and
  does not reach the images. Public availability is not permission.
- The documented image listing has no licence, rights holder, photographer or credit field, so
  rights cannot be filtered or proven by machine through it. `approved` is an editorial state, not
  a rights clearance.
- The latest readable IA terms, dated 2014 and not verified as current, grant access for
  scholarship and research only and limit use to noninfringing or fair use.
- The cover-art database dump is CC BY-NC-SA 3.0, which does not permit commercial use. The
  licences of the listing JSON and of the web service's cover-art summary are unknown.
- No provider removal deadline, recheck rule, removal feed or notification for downstream copies
  was found. No cleared way to refresh or remove stored references was found either.
- A MetaBrainz support tier cannot license third-party image copyright, and no page read says that
  a tier covers CAA.

The verdict does not find that deep linking is unlawful. It finds no permission on which to ship
it. It does not find that permission would be refused, or that CAA's coverage or identity fit is
poor. The provider-wide artwork counts in the rights spike say nothing measured about GrooveMap's
catalog.

### What GrooveMap does instead

Nothing replaces this integration. This record adds no provider, data source, artwork source,
product surface or work item.

- The spikes' searches found no GrooveMap artwork acquisition, storage or display path, so there
  is none to extend, replace or remove. The searches were not exhaustive.
- GrooveMap therefore gains no CAA covers, back covers or booklets. That is an accepted gap of
  unmeasured size.
- Nothing stands in for CAA art: no scraping, third-party copy, title-and-artist guess or
  generated substitute. The rights spike records that Discogs images are Restricted Data and are
  not a substitute route. It did not re-verify that entry, and this record approves no other
  artwork provider.
- This decision places no new restriction on MusicBrainz CC0 identifiers GrooveMap already holds.
  Catalog ingestion stays with the owners that [ADR 0005](0005-source-owned-catalog-ingestion.md)
  sets.
- The reference-only design in the rights spike's recommendation is **not approved**. It is the
  only design for which the rights spike recommends reopening.
- An identity-fit measurement from CC0 identifiers already held needs no CAA permission. It is
  **neither approved nor run** here (open question Q9). It would not measure artwork coverage or
  change this verdict. No bead is filed for it.

### Allowed data and use scope

| Activity | Allowed under this decision |
| --- | --- |
| Send an automated request to CAA, MusicBrainz, MetaBrainz or IA for this evaluation: API, dump, website or sample | No |
| Download, ingest, mirror, cache, store, proxy or bundle CAA images | No |
| Derive from images: resized copies, thumbnails, hashes, palettes, OCR text or embeddings | No |
| Display images, including by deep link, or redistribute them through an API or export | No |
| Add artwork references, or listing or cover-art summary fields, to a schema, contract, vocabulary or product | No |
| Use the cover-art database tables on a commercial path | No, without a separate licence |
| Use the cover-art database tables for a noncommercial measurement | Not authorized here. It needs the Q8 decision, and its output stays out of product and redistributable artifacts |
| Ingest uploader, editor, edit-note, edit-history or free-text comment data | No |
| Contact a provider or counsel for permission, create an account or key, accept terms, or buy a tier | Not authorized here; operator decisions |
| Keep GrooveMap's research records that paraphrase, briefly quote and cite the sources | Yes |
| Hold and redistribute MusicBrainz CC0 core identifiers, including release MBIDs and release-group links | Yes; this decision does not change it |

### Costs

| Item | Cost | Basis |
| --- | --- | --- |
| This decision | No fee, no provider request, no stored CAA data, no infrastructure | This record |
| Spikes | No account, key, agreement or payment. The rights spike made the requests it logs and downloaded no image; the fit spike made no request | Both spikes |
| Per-request or per-image CAA fee | None found | Rights spike, "Size and cost" |
| MetaBrainz support tiers, not bought | Listed monthly amounts start at 0 USD (Non-profit, Stealth Start-Up), 100 (Bronze), 600 (Silver), 1,250 (Gold) and 2,000 (Unicorn). No tier is shown to cover CAA, and none licenses third-party images | Rights spike, "Size and cost" |
| Per-image permission, legal review, IA approval or commercial fee | Unknown | Rights spike, "Size and cost" |
| Measurement, only if permitted | Planning figures: at most 4,800 listing lookups and 2,400 thumbnail `HEAD` chains, at most 2 hours at a self-imposed one per second before redirects and retries. Dump preparation and labeling 600 pairs are not estimated. A self-imposed pace is not permission | Fit spike, "Planned sample design" |
| Production references, requests, storage and serving | Not estimated | Fit spike, "Storage and resource estimates" |

The spikes' image mirror totals describe a design that is not authorized. They are not a cost of
anything this record allows.

## Reopening this provider

Reopening takes a permission or legal basis that matches the act GrooveMap intends. None of these
exists today.

| Intended act | Licence or permission required |
| --- | --- |
| Show an image by reference, with no stored or proxied bytes | G0: written permission, or qualified counsel's recorded basis, covering the exact intended use, including commercial use if the deployment is commercial, in each jurisdiction served, with a notice-and-takedown process (Q2, Q4, Q5) |
| Use the web service or cover-art metadata commercially | MetaBrainz's written answer on commercial use, the listing licence and whether a support tier is required or covers it (Q3). Any agreement or licence it requires must be in place |
| Use the cover-art database tables, or Live Data Feed updates of them, commercially | A separate commercial licence in place of CC BY-NC-SA 3.0 |
| Store, cache, resize, redistribute or derive from images | A grant that covers that act, from someone entitled to give it. G0 for reference-only display does not cover it, and neither does a MetaBrainz tier |
| Measure listed metadata from the cover-art database dump | A recorded decision that the measurement is noncommercial, or a separate commercial licence (Q8). This cannot measure delivery |

Whatever supplies the right for reference-only display must also settle:

1. whether a commercial product may deep link or cache, and under what conditions and limits;
2. which metadata and provenance fields may be kept, for how long, and whether aggregate results
   may be published in a public repository;
3. request limits and a permitted way to refresh listings and follow MBID merges;
4. how removals are signalled and how quickly a removed image must stop being shown.

Written permission for one act does not cover another. Public availability, a permissive
`robots.txt`, an unpublished rate limit, attribution, deep linking by MusicBrainz itself or a paid
support tier does not reopen this decision.

A permission or basis reopens the evaluation. It is not a GO. The work then returns to planning,
in this order:

1. Answer Q6 and Q1 before any automated request. The terms must also allow the planned requests,
   and the operator must lift the no-provider-request decision (Q7). Any client must send a
   confirmed contact.
2. Recheck the dated sources and resolve the rights spike's
   [explicit unknowns](../spikes/gm-design-epff-cover-art-archive-rights.md#explicit-unknowns)
   that the planned use depends on.
3. Confirm or amend thresholds T1 to T6 before looking at results (Q7), pin the dump frames, and
   run the planned draw without replacing failures. First record, from a permitted source, the
   image type value that means booklet.
4. Close the identity and schema prerequisites below as far as the planned use needs them.
5. Record a new decision that amends or supersedes this one. Only a GO there allows
   implementation planning.

The only design to bring back is the rights spike's reference-only one: no stored or proxied
bytes, exact edition first, a visibly labeled release-group fallback that records its source
release, a link to the MusicBrainz release, a placeholder on failure, a kill switch, per-image
suppression that overrides any refresh, and a disclosure that IA receives the user's request data.
The design alone supplies no lawful removal or refresh mechanism.

### Prerequisites for any later integration

From the fit spike's
[missing identity and schema prerequisites](../spikes/gm-design-1hm4-cover-art-archive-fit.md#missing-identity-and-schema-prerequisites):

- The identity vocabulary has no entity kind for an image or artwork reference. Whether one is
  needed is undecided.
- No schema was found for artwork references, field-level permission records or per-image
  suppression.
- A deterministic rule for choosing among several MBIDs for one Discogs release is undecided.
  Without one, an ambiguous mapping must show no exact-edition art.
- A resolver that reads only `musicbrainz.releases.discogs_release_id` would miss releases that a
  reviewed promotion links through aliases
  ([ADR 0014](0014-cross-catalog-edition-candidates.md)). Unreviewed candidates are never a source
  of artwork identity.
- A release-group or Discogs master result is album-level art, never evidence about a pressing.
- The graph projection and release-group index limits the fit spike records need rechecking.
- Completeness of the CC0 identifiers and of `release_group_mbid` is unmeasured.

## Unresolved operator decisions

None of these blocks the NO-GO. Without an answer, the NO-GO stands. Q1 to Q6 are the rights
spike's [open operator questions](../spikes/gm-design-epff-cover-art-archive-rights.md#open-operator-questions),
with the same numbers. None has been acted on and no answer is recorded. The 2026-11-30 decisions
in Context do not answer them.

| # | Question |
| --- | --- |
| Q1 | Will you read the current IA terms in a browser and record the text and date? |
| Q2 | Will you ask IA (`info@archive.org`) in writing whether a commercial product may deep link or cache CAA images, under what conditions and limits, and how removals are signalled? |
| Q3 | Will you ask MetaBrainz about commercial use of the web service and cover-art metadata, the `index.json` licence, and whether a support tier is required or covers any of it? |
| Q4 | Will qualified counsel decide whether any legal basis supports reference-only display, in which jurisdictions, and with what notice-and-takedown process? |
| Q5 | Is GrooveMap's intended deployment commercial, noncommercial or both, and which tier, if any, would you accept? |
| Q6 | Will a person check in a browser whether MetaBrainz, MusicBrainz or IA terms restrict automated access or copying, and whether the `/ws` rule in `musicbrainz.org/robots.txt` applies to documented API clients? |
| Q7 | Only when a measurement is permitted: do you lift the no-provider-request decision, and do you confirm or amend the fit spike's [thresholds T1 to T6](../spikes/gm-design-1hm4-cover-art-archive-fit.md#proposed-decision-thresholds) before it runs? |
| Q8 | Do you decide that a measurement from the cover-art database dump is noncommercial, or obtain a separate commercial licence, or leave the dump unused? |
| Q9 | Separately from artwork rights: do you want identity fit measured offline from permitted CC0 identifiers? It needs your decision, read access to a permitted copy and a reviewer for the pairs. |

## Ownership

| Concern | Owner |
| --- | --- |
| This record, the provider licensing survey, and noticing a reason to revisit | `design` |
| Q1 to Q9, any outreach, counsel, purchase or agreement | The operator |
| Implementation | No repository. No work is filed |

The fit spike's
[repository ownership table](../spikes/gm-design-1hm4-cover-art-archive-fit.md#repository-ownership)
proposes owners for a later GO. This record assigns none of that work. A runtime listing fetch, if
ever permitted, has no assigned owner or cleared acquisition path.

## Consequences

- The epic `gm-design-cr1r` can close on this NO-GO. A later reopening is new planning work that
  cites this record.
- GrooveMap takes on no CAA, MetaBrainz or IA dependency, credential, fee or takedown duty from
  this evaluation, and its users' browsers send IA no request for CAA art from GrooveMap.
- Whether CAA art would add useful coverage stays unknown.
- Provider terms can change. A change does not by itself reverse this decision, and anyone
  revisiting it must not assume the spikes' reading is still current.
