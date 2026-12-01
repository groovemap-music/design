# Cover Art Archive coverage and identity fit

Status: BLOCKED on access rights. Nothing was measured.
Record date: 2026-11-30 (local)
Spike: `gm-design-1hm4`
Epic: `gm-design-cr1r`

This is an engineering record, not legal advice.

## Question

What would the Cover Art Archive (CAA) add to GrooveMap for Release and release-group covers,
back covers and booklets, and how well does that artwork fit the identities GrooveMap holds?

This covers exact-edition coverage against release-group fallback, identity match precision and
ambiguity, new fields and edges, freshness, rights metadata, attribution, removal, storage cost
and availability.

**The question is not answered.** The [rights spike](gm-design-epff-cover-art-archive-rights.md)
(`gm-design-epff`, merged) found no permission to acquire or use the images. On 2026-11-30 the
operator decided to record this measurement as blocked, with no API use.

## Method

### What was done

- Read the merged rights spike. Every statement here about CAA, MusicBrainz as a provider,
  MetaBrainz or the Internet Archive (IA) comes from it, with its evidence date of
  2026-12-01 UTC. None was rechecked.
- Read records already in this repository for identity mappings, schema prerequisites and
  ownership: ADRs [0001](../adr/0001-repository-ownership-boundary.md),
  [0005](../adr/0005-source-owned-catalog-ingestion.md),
  [0009](../adr/0009-native-identity-and-provider-aliases.md),
  [0012](../adr/0012-postgresql-property-graph-migration.md),
  [0014](../adr/0014-cross-catalog-edition-candidates.md) and
  [0016](../adr/0016-strata-graph-view.md), the
  [identity vocabulary](../../taxonomy/identity/v1/identity-vocabulary.json) and the
  [`gm-design-1h2l` spike](gm-design-1h2l-strata-ladder.md). Sibling repositories were not
  opened, so statements about their code are as old as the record that makes them.
- Did arithmetic on figures from those records, and computed interval widths for the planned
  samples.

**No request of any kind was sent to CAA, MusicBrainz, MetaBrainz or IA:** no API, dump or
website request, and no key, including a public test key. No image, listing or dump was
downloaded, and no database was queried. No product code or production data changed.

### Proposed decision thresholds

None of these has been applied. They are proposals for the operator to confirm or change
**before** any measurement runs. They are not blind to all data: they were written after reading
the rights spike's MusicBrainz-wide artwork counts and the Discogs-link counts under
[Identity fit](#identity-fit-repository-records-not-caa-coverage). No coverage, precision or
availability result for the planned samples existed.

| Gate | Measure | Proposed bar | If missed |
| --- | --- | --- | --- |
| G0 rights | A written permission, or counsel's recorded basis, that covers the exact intended use, including commercial use if the deployment is commercial | Required | NO-GO, whatever the other results |
| T1 exact-edition front | Share of Discogs-linked sampled releases with a front image on that release, population-weighted | Lower bound of the 95% interval at least 50% | NO-GO for an artwork integration on this identity route |
| T2 identity precision | Correct pairs among 400 one-to-one MusicBrainz-Discogs release pairs, with unresolvable pairs counted as wrong | 95% Wilson lower bound at least 98% (at most 2 errors in 400) | NO-GO for showing art as the exact edition on Discogs releases |
| T3 fallback value | Linked sampled releases with no exact front that get one from the release group, as percentage points of all linked releases, weighted | At least 10 points | Ship no release-group fallback |
| T4 back or booklet | Share of linked sampled releases with at least one back or booklet image, weighted | Lower bound of the 95% interval at least 25% | Leave back covers and booklets out of the first scope |
| T5 delivery | Listed front thumbnails whose 250 px `HEAD` chain does not end in success | At most 2% | NO-GO until a rerun meets it |
| T6 removal | A suppressed or removed image stops being shown | Local suppression at once; a detected upstream removal within 24 hours | NO-GO |

T6 is a design requirement to demonstrate, not a sample statistic. The rights spike found no
provider removal deadline, feed or recheck interval, so the 24 hours is a GrooveMap proposal and
does not satisfy any known provider term. A permission with a stricter rule replaces it.

Reach across the whole Discogs catalog is to be reported but has no proposed bar. Its upper
bound was already known when this was written, and no recorded product requirement sets a
minimum.

### Planned sample design (not drawn)

**Frame.** MusicBrainz releases in one pinned release dump, joined to one pinned Discogs release
dump. A run records both dump names, dates and checksums, and uses CC0 core fields only. It must
use copies it is permitted to hold; this record neither fetches them nor authorizes fetching
them. No frame was pinned or built, so no release identifiers are listed here.

**Coverage strata**, 2 x 3 x 4 = 24 cells:

| Axis | Values |
| --- | --- |
| Identity route | *Linked*: the release's first Discogs release URL relation names a release in the pinned Discogs dump. *MusicBrainz-only*: it has no Discogs release link. A link to a release missing from that dump is excluded and counted. |
| Medium | *Vinyl*: at least one medium, and every medium's format string contains `Vinyl`. *CD*: at least one medium, and every format string contains `CD`. *Other*: all else, including mixed, digital and missing formats. A medium whose string contains both words counts as other. |
| Release year, first four characters of the release date | Before 1990; 1990 to 2009; 2010 or later; missing or not a four-digit year |

**Draw.** For each release, compute SHA-256 of the UTF-8 string
`gm-design-1hm4/v1|<lowercase release MBID>`. Within each cell, sort by the hexadecimal digest
and take the first 100, or every release if the cell has fewer. The draw depends on no random
number generator, runtime or row order. A failed, missing or redirected release stays in the
sample as a recorded outcome and is never replaced.

**Estimates.** Weight each cell by its share of the frame, and report every cell's frame count,
drawn count and unweighted result. At a proportion of 50%, the 95% Wilson half-width is about
9.6 points for a full cell of 100, 2.8 points for an unweighted 1,200 and 2.0 points for an
unweighted 2,400. Weighting widens the pooled intervals; the run must report the weighted ones.

**Identity precision sample.** From the linked route, form MusicBrainz-Discogs release pairs and
use the same digest of the MusicBrainz release MBID. Take the first 400 whose Discogs id is
claimed by exactly one MusicBrainz release in the frame (the T2 gate), and separately the first
200 whose Discogs id is claimed by more than one (reported, not gated). A person labels each pair
correct, wrong or unresolvable from barcode, label and catalogue number, format, country, date
and track count in the two dumps. The link under test is not evidence for itself. This sample
needs no CAA data and no artwork.

**Per sampled release, once permitted:** the release listing; the release-group listing when the
release has no front; for each image the id, types, front and back flags, approval flag and
the release it came from; and a `HEAD` chain for the listed 250 px front. No image body, no
uploader, editor, comment or edit data. Commit only aggregates. Whether per-release results may
be retained at all depends on the metadata licence, which the rights spike records as unknown.

**Resource estimate for a run** (arithmetic, not observed): up to 2,400 release listings and up
to 2,400 release-group listings, so at most 4,800 listing lookups, plus at most 2,400 thumbnail
`HEAD` chains. At a self-imposed one lookup or chain per second that is at most 7,200 seconds,
or 2 hours, before redirect hops and retries. The rights spike found no published numeric IA
download limit, and a self-imposed pace is not permission. Preparing the dumps and labeling the
600 pairs cost extra time that was not estimated.

## Evidence

### What was measured

| Required result | Value |
| --- | --- |
| Coverage sample size | Planned at most 2,400 releases; **executed 0** |
| Precision sample size | Planned at most 600 pairs; **executed 0** |
| Exact-edition front, back and booklet coverage | **Not measured (blocked)** |
| Release-group fallback coverage | **Not measured (blocked)** |
| Match precision of artwork on GrooveMap identities | **Not measured** |
| Ambiguity for artwork matching | **Not measured.** The upstream link ambiguity count below is not this measure. |
| Incremental fields and edges, counted | **Not measured (blocked)** |
| Freshness and removal behavior over time | **Not measured (blocked)** |
| Delivery availability and latency | **Not measured (blocked)** |
| Image sizes for GrooveMap's catalog | **Not measured (blocked)** |
| Request failures | None to report: no request was made |

Missing access is not evidence. These rows say nothing about whether coverage is high or low.

### Why it is blocked

From the rights spike:

- Its verdict is **NO-GO** for ingesting, mirroring, server-side caching, bundling,
  redistributing or commercially displaying CAA images, and for deriving data from them.
- Every image is stated to be copyrighted by its owner, no source read grants GrooveMap a
  licence, and MusicBrainz's CC0 does not reach the images. The documented image listing has no
  licence or rights-holder field.
- The latest readable IA terms, from 2014 and not verified as current, limit access to
  scholarship and research and to noninfringing or fair use.
- The cover-art database dump is CC BY-NC-SA 3.0. The licences of the listing JSON and of the
  web service's cover-art summary are unknown.
- `musicbrainz.org/robots.txt` disallows `/ws`, and whether that applies to API clients is
  unresolved. `coverartarchive.org/robots.txt` allows all paths, which is not a licence.
- The spike discloses that some of its own provider requests preceded its reading of the terms
  and `robots.txt`. Its open questions 1 and 6 had to be answered before any further automated
  request for this evaluation. No answer is recorded.

The spike's second recommendation suggested measuring identity fit from CC0 identifiers
GrooveMap already holds. That work needs no provider request, so the rights verdict does not by
itself forbid it. It was **not run here**: the operator directed that this measurement be
recorded as blocked, and this record read no catalog database or dump. The same recommendation
requires a decision that use is noncommercial before the cover-art dump is used, even to
measure.

### What would unblock it

Question numbers are the rights spike's
[open operator questions](gm-design-epff-cover-art-archive-rights.md#open-operator-questions).
None has been acted on.

| Work | Needed first |
| --- | --- |
| Any automated live request, including the bounded sample | A person's browser check of the automated-access terms and of the `/ws` rule (question 6), and the current IA terms read and recorded (question 1). These are necessary, not sufficient: the terms must also allow the planned measurement, and the operator must lift the no-API-use decision. |
| Coverage measurement for a commercial product | The above, plus written answers from IA on linking, caching, limits and removal (question 2) and from MetaBrainz on commercial use, the listing licence and support tiers (question 3), with the intended deployment decided (question 5) |
| Measurement from the cover-art database dump | A decision that the measurement is noncommercial, or a separate commercial licence. Output stays out of product and redistributable artifacts. This could measure listed metadata only, not delivery, and the frame and draw would need no live request. |
| Showing any image, even by reference | Permission or counsel's basis for the jurisdictions served, with a notice-and-takedown process (questions 2 and 4). This is G0. |
| Storing, resizing, redistributing or deriving from images | A grant that covers that act. A MetaBrainz tier cannot license third-party image copyright. |
| Identity fit alone, from CC0 identifiers already held | An operator decision to run it, read access to a permitted copy of the identifiers, and a reviewer for the pairs. No CAA permission is needed, and the result is not CAA coverage. |

### Known from the rights spike

None of this is a measurement of GrooveMap's catalog.

- **Provider-wide counts.** MusicBrainz's statistics page, as of 2026-12-01 UTC, reported
  4,039,622 releases with cover art (67.6%) and 7,752,477 pieces of art. These are neither
  front-image counts nor a figure for releases GrooveMap holds, and **must not be read against
  T1 or T4**.
- **Editions and fallback.** CAA indexes art by MusicBrainz release id. A release-group result
  borrows another release's art, so it says nothing about the user's pressing. The published
  redirect source picks the explicitly chosen release, then images not typed `Raw/Unedited`,
  then the earliest release; the API page instead describes 404 when no image has been chosen.
  The deployed behavior was not tested.
- **Fields.** The documented listing has image and thumbnail URLs, types, front, back, comment,
  approved, edit and id, plus the release URL. The bulk tables add data such as upload date,
  MIME type and file sizes, under the noncommercial licence.
- **Freshness and removal.** Images can be added, reordered, retyped and re-chosen as front. An
  image id's file name is stable, but availability is not. No removal feed, deadline or recheck
  rule was found. One sample thumbnail carried a six-hour `Cache-Control`, which grants no
  retention right. The meaning of `darkened` is inferred, not documented.
- **Availability.** No service-level agreement was found, delivery crosses `coverartarchive.org`
  and IA, and a thumbnail backlog was announced on the evidence date.
- **Attribution.** No image attribution rule or credit field was found, and attribution would
  not cure missing permission. The bulk tables require credit and share-alike.
- **Cost.** No per-request or per-image CAA fee was found. Monthly MetaBrainz tiers started at
  $0 to $2,000 US, none shown to cover CAA. Legal review, per-image permission and any IA
  commercial fee have unknown cost.
- **Existing paths.** No artwork acquisition, storage or display path was found in GrooveMap.
  The searches were not exhaustive. `catalog-api`'s `with_image` is a counter its comment says
  is always zero, not an artwork path.

### Identity fit: repository records, not CAA coverage

The `gm-design-1h2l` spike counted catalog links from MusicBrainz release dump
`20261021-001001` and Discogs releases dump `20261001`. It was run for another question, was not
rerun here, and its two dumps differ in date.

| Figure | Count |
| --- | ---: |
| MusicBrainz releases | 5,867,935 |
| Linked to a Discogs release | 1,890,540 (32.22%) |
| MusicBrainz-only | 3,977,395 (67.78%) |
| MusicBrainz releases linked to more than one Discogs release; ingestion keeps the first | 12,791 |
| Linked to a Discogs release absent from the Discogs dump | 6,670 |
| Discogs releases in the dump | 19,492,392 |

**Derived bound, not a measured match rate.** If the 6,670 are among the linked releases and
ingestion's one stored link per release is used, at most 1,883,870 distinct Discogs releases in
that dump have a MusicBrainz release on this route, **at most 9.66%** of 19,492,392. The real
share is lower if several MusicBrainz releases name one Discogs release, which was not counted.
It says nothing about whether the links are right, whether those releases have art, or how the
bound changes for the releases users own. It excludes any identity that other routes could add.

The 12,791 releases show ambiguity from the MusicBrainz side only: keeping the first link hides
the others. The 1.52% disagreement `gm-design-1h2l` reports between master-link and sibling
paths concerns attachment to a Discogs master, not release artwork.

### Entity mappings and provenance

This is a mapping an integration would need. Nothing here is built or approved.

| From | To | Existing basis | Rule for artwork |
| --- | --- | --- | --- |
| Discogs release | MusicBrainz release MBID | `musicbrainz.releases.discogs_release_id`, from the catalog's URL relation; `provider_aliases` and `gm_item_id` for native identity | Resolve only through a current, trustworthy mapping. Several MBIDs for one release are ambiguous: show no exact art without a recorded selection rule. Never match on title and artist. |
| MusicBrainz release | CAA listing | MBID; CAA indexes by release id | The only exact-edition link |
| MusicBrainz release | Release group | `musicbrainz.releases.release_group_mbid` | Used only for a visibly labeled fallback |
| Discogs master | MusicBrainz release group | `musicbrainz.release_groups.discogs_master_id` | A master may reach release-group art only as album-level art. It is never evidence about a pressing. |
| MusicBrainz-only release | Native catalog item | `gm_item_id` on `musicbrainz.releases` (ADR 0009) | Art can attach by MBID, but Discogs-keyed readers will not reach it |
| Unreviewed edition candidate | Anything | ADR 0014 keeps candidates out of identity; its section 6 DEFER blocks promotion | Never a source of artwork identity |

Per ADR 0014, a reviewed promotion would move aliases without writing `discogs_release_id`.
An artwork resolver that joined on that column alone would therefore miss promoted releases.

**Provenance** each reference would have to keep: provider; requested MBID; source release MBID
the image came from; image id; types and front or back flags; resolution route (exact edition or
release-group fallback); the mapping used, with its `source`, confidence and validity interval;
retrieval time and `ETag` or `Last-Modified`; the permission or licence record it relies on; and
suppression or removal state. Store the MBID and image id or the `coverartarchive.org` URL, never
a final IA URL, which would bypass MBID merge redirects. `approved` is not a rights clearance.

### Incremental fields and edges, if permitted

These are candidates only; **the counted increment is not measured**. With no artwork path found,
all of them would be new: an image reference keyed by release MBID and image id; types, front and
back flags; the borrowed source release for a fallback; and the provenance
and suppression fields above. Booklets would have to be told apart by image type. The rights spike
lists the types field but not its values, so a run must first record the type value that means
booklet, from a permitted source; T4 depends on it. The new relationships would be release to image reference, and
release or master to a borrowed fallback image through a release group. No identity edge between
catalogs would be gained: art is found through links GrooveMap must already have. This record
proposes no property-graph or Neo4j edge.

### Missing identity and schema prerequisites

- The [identity vocabulary](../../taxonomy/identity/v1/identity-vocabulary.json) has no entity
  kind for an image or artwork reference, and `provider_aliases` covers catalog entities. A
  reference table keyed by MBID and image id would avoid a new native entity. Whether one is
  needed is undecided.
- No schema was found for artwork references, field-level licence or permission records, or
  per-image suppression.
- Per ADR 0012's 2026-09-25 amendment, `graph.mb_release` published `discogs_release_id` and no
  native id, and no edge joined MusicBrainz vertices to Discogs vertices.
- `gm-design-1h2l` found no index on `musicbrainz.releases (release_group_mbid)`, and ADR 0016
  records the need. Its current state was not checked here.
- A deterministic rule for choosing among several MBIDs for one Discogs release is undecided.
  Ingestion keeping the first link is not evidence that the first is right.
- Completeness of `release_group_mbid` and of the CC0 identifiers GrooveMap holds is unmeasured.

### Acquisition and delta strategy

**Permitted now:** none for artwork or CAA-derived fields. The rights spike places no new
restriction on MusicBrainz CC0 identifiers GrooveMap already holds.

**For a future decision only, not approved:** the rights spike's reference-only design stores and
proxies no bytes, resolves the exact edition first, labels the release-group fallback, links to
the MusicBrainz release, shows a placeholder on 404, 503, timeout or a missing thumbnail, has a
kill switch and per-image suppression, and discloses to users that IA receives their request
data. Local suppression must override any refresh. A delta would need to recheck listings for
removed, retyped or re-chosen images and follow MBID merges, but no supported path for that is
cleared: MusicBrainz asks clients not to poll for changes, the Live Data Feed carries the
noncommercial cover-art tables, and no removal feed was found. **A reference-only design does not
by itself supply a lawful removal or refresh mechanism.** A catalog-wide crawl is not proposed:
the spike puts 4 million lookups at one per second at about 47 days, and no source authorizes it.

### Storage and resource estimates

For the integration, the only recommended design stores no image bytes. Reference-row volume and
serving cost depend on coverage, so they are **not estimated**.

The rights spike's mirror arithmetic is illustrative, uses the smallest and largest sizes in one
six-image sample item, excludes replicas, backups, bandwidth and object overhead, and describes
an **unauthorized** design:

| Hypothetical mirror | Arithmetic total |
| --- | --- |
| One 250 px front per release with art | 32 to 72 GB |
| One 500 px front per release with art | 112 to 224 GB |
| One 1200 px front per release with art | 0.16 to 1.04 TB |
| Every original piece | 0.59 to 19 TB |

Releases with art are not releases with a front, and none of these totals applies to GrooveMap's
catalog.

### Repository ownership

Proposed placement under ADRs 0001 and 0005, for a later decision. No work is filed.

| Concern | Owner |
| --- | --- |
| Rights record, public decision, vocabulary changes, these spikes | `design` |
| Source acquisition and normalization of MusicBrainz data | `musicbrainz-ingestion` |
| Persisting MusicBrainz identifiers and aliases | `musicbrainz-sql-loader` |
| Reference, provenance, permission and suppression schema; any index | `database-schema` |
| Resolution, fallback labeling, suppression, kill switch and admin removal | `catalog-api` |
| Display, placeholder and privacy disclosure at the point of use | `graph-explorer` |
| Rollout and configuration | `deployment` |

No new ingestion service or repository is proposed. A runtime listing fetch, if ever permitted,
has no assigned owner or cleared acquisition path; assigning it must respect ADR 0005.

### Limitations and failures

- The measurement itself failed to run: it is blocked, and every empirical result is absent.
- The sample design is untested. Cell populations are unknown, some cells may be small, and the
  medium rule may put many releases in *Other*.
- A MusicBrainz release frame does not represent users' collections or the Discogs catalog.
  Discogs releases with no MusicBrainz link are outside the coverage sample.
- The thresholds are judgments with no product research behind them.
- Provider facts inherit every limit and unknown in the rights spike, including unverified IA
  terms and unread policies.

## Verdict

**NO-GO**

**Measurement status: BLOCKED on access rights.** NO-GO means no integration or measurement run
may proceed on this record. It is **not** a finding that CAA has low coverage, a poor identity
fit or little incremental value. None of T1 to T6 was evaluated, and G0 is not met.

## Recommendation

1. Give `gm-design-lgzy` both spikes. Record that rights are NO-GO and that coverage, match
   precision, ambiguity and incremental value are unmeasured, not negative.
2. Add no artwork ingestion, image store, proxy, schema or CAA-derived field, and send no
   automated request for this evaluation.
3. Reopen only after the operator has the access in
   [What would unblock it](#what-would-unblock-it) for the intended work. Then recheck the dated
   sources, confirm or amend the thresholds before looking at results, pin the frames, and run
   the planned draw without replacing failures.
4. If identity fit is wanted while rights stay open, the operator can decide to file a separate,
   offline measurement from permitted CC0 identifiers. Report it as identity fit only, never as
   artwork coverage.
