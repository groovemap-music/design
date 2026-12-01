# Spike: SecondHandSongs coverage and identity fit

Status: **NO-GO, blocked on access rights.** Coverage and identity fit are **not measured**.
Zero units were sampled. This result says nothing about the coverage or quality of
SecondHandSongs data.  
Evidence date: 2026-11-30  
Spike: `gm-design-kbki`  
Related: [acquisition and reuse boundaries](gm-design-ftwk-secondhandsongs-rights.md)
(`gm-design-ftwk`, the rights spike), `gm-design-q9y0` (ingestion decision)

The operator decided on 2026-11-30 to record this measurement as blocked, with no API use.

## Question

What would SecondHandSongs add to GrooveMap in original works, covers, adaptations, and
relations between works and performances, and can its entities be matched to GrooveMap's
identities precisely enough to use them?

A musical work is not a recording, and neither is a release. They are counted and matched
separately throughout.

## Method

### What was done

This was a desk record. The inputs were the rights spike and GrooveMap's own tracked records:
[ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
[ADR 0009](../adr/0009-native-identity-and-provider-aliases.md), the
[identity vocabulary](../../taxonomy/identity/v1/identity-vocabulary.json), and the
[media-taxonomy program record](../programs/media-taxonomy.md). Every statement here about the
provider is taken from the rights spike, which carries the sources and capture dates. None was
checked again.

This spike sent no request of any kind to the provider: not to its website, API, or published
datasets, including the SHS-100K repository. It used no key, including the published sample
key, and contacted nobody. It retrieved no provider record, drew no sample, ran no matcher,
wrote to no database, and changed no product code.

### Why the measurement is blocked

The [rights spike's verdict](gm-design-ftwk-secondhandsongs-rights.md#verdict) is NO-GO.
Its sections carry the detail.

| Route to a sample | Why it is closed | Rights spike |
| --- | --- | --- |
| Website collection | The terms bar scripted access, and website data retrieval is not permitted | E2 |
| API without a key | A call being technically possible does not permit it. Non-private use needs written authorization before retrieval | E3, E4 |
| API with a key, including the sample key | The same approval requirement. No authorization has been requested or granted | E4 |
| Private-use allowance | An evaluation for a public project, with published findings, should be treated as outside private use. The rights spike marks this as its inference, unconfirmed by the provider | E4 |
| Academic licence | GrooveMap is not an accredited degree-granting institution | E4 |
| CC BY-NC 4.0 statement on the API | It conflicts with the newer terms, may predate them, and gives no commercial path | E5 |
| SHS-100K dataset | Non-commercial only. Whether a GrooveMap evaluation is allowed is unknown. It is also popularity-filtered, with no releases, credits, or described adaptation relations | E6 |

A human browsing the website is no substitute. Terms section 12.1 allows casual browsing and
bars retrieval, including storage of data "via browser" (E2).

### Decision thresholds, stated before any evaluation

These are proposals. They were written with no provider data in hand, and nothing has been
evaluated against them. A later run should fix them, or record its changes, before it
retrieves anything. A measurement GO needs all of T1 to T5. T0 comes first, and passing T1
to T5 does not authorize ingestion.

| ID | Gate | Proposed threshold |
| --- | --- | --- |
| T0 | Rights, before any retrieval | A written grant covers the evaluation, local storage for its duration, publication of aggregate results, and an authorized API client (rights spike E9) |
| T1 | Match precision, for performance matches and again for work matches | Wilson 95% lower bound of at least 0.95 over automatically accepted matches. This needs at least 73 accepted matches even with no errors. Fewer accepted matches leave the gate undecided |
| T2 | Ambiguity | At most 10% of units with any candidate remain tied or unresolved under the fixed rules |
| T3 | Work coverage | At least 30% of units, population-weighted, resolve to a correct SHS work, and at least 15% in each genre group |
| T4 | Incremental relations | At least 20% of correctly matched units gain a verified original, cover, or adaptation relation absent from the baseline, and the Wilson 95% lower bound on precision of sampled new relations is at least 0.95 |
| T5 | Freshness and refresh | The agreed quota can re-read the intended scope within the agreed refresh interval, and every agreed correction and deletion deadline can be met |
| T6 | Cost | No numeric threshold. No price is published, so the operator decides on a quoted one |

T3 and T4 are product judgements about whether a restricted, separately licensed source is
worth carrying. The operator may set them differently, but should do so before seeing results.

### Planned stratified sample (not drawn)

The sampling frame comes from the GrooveMap side, so that the provider's contents cannot
select the units. It measures coverage of GrooveMap's catalog, not the provider's total size.

- **Frame.** Discogs masters in one pinned monthly dump, with a four-digit year, at least one
  main-release track with a title, and a genre in the groups below. The run records the dump
  name and SHA-256 digest.
- **Strata.** Three eras by master year (before 1970; 1970 to 1999; 2000 or later) by four
  genre groups: **jazz** (Jazz, Blues); **roots** (Folk, World, & Country; Latin; Reggae);
  **urban and electronic** (Funk / Soul; Hip Hop; Electronic); and **rock and pop** (Rock,
  Pop). A master in several groups goes to the first listed. This makes 12 cells.
- **Size.** 25 masters in each cell, 300 in all, plus a separate booster of 50 masters whose
  chosen track title has no Latin-script letter, for 350 planned units. The booster is
  reported alone and excluded from pooled estimates. A short cell is taken whole and its
  shortfall is reported, not moved to another cell.
- **Selection.** Within each cell, order masters by the SHA-256 of the UTF-8 string
  `gm-design-kbki|v1|<cell>|<master id>` and take the lowest. The cell names are
  `<era>|<group>`, with eras `pre1970`, `1970-1999`, and `2000plus`, and groups `jazz`,
  `roots`, `urban-electronic`, and `rock-pop`. The booster uses the cell name `nonlatin`,
  is drawn after the 12 cells, and excludes masters already drawn.
- **Query unit.** One track from each master's main release: the lowest SHA-256 of
  `gm-design-kbki|v1|track|<master id>|<track position>`, with its title and credited
  performers.
- **Split.** Units whose selection hash, read as an integer, is divisible by 5 are for
  matching-rule development. Rules are frozen before the other units are queried.
- **Weights.** Pooled coverage weights each cell by its share of the frame. Raw counts and
  per-cell results are also reported.

The exact sample size achieved is **0**. The frame was not built, and no unit identifier is
listed or implied.

### Planned matching and adjudication

1. For each unit, search for performances by title and performer. Keep every candidate within
   a fixed per-unit request cap, set before the run.
2. Accept a performance match automatically only when normalized title and performer agree and
   one candidate remains. A release's Discogs link, EAN, or catalogue number is supporting
   evidence for the release. It does not identify a performance or a work on that release.
3. Resolve the work or works from the accepted performance. Keep a medley as several works.
4. A person labels each unit as correct, wrong, ambiguous, absent, or not determinable, with
   evidence from sources other than the candidate alone. A second person labels a 20% subset
   independently, and disagreements are reported.
5. Count each of these separately: no candidate, request failure, quota stop, tie, and
   truncation by the request cap. A failed or unqueried unit is not an absent one. "No
   candidate" means this search method found none, not that the provider lacks the work.

### Planned baseline for incremental value

"Incremental" means absent from what GrooveMap could use without this provider:

- **What GrooveMap holds today.** Discogs artists, labels, masters, and releases, and
  MusicBrainz artists, labels, release groups, and releases. MusicBrainz recordings, works,
  and tracks were outside the media-taxonomy program, and ADR 0009 defines no native work or
  recording.
- **The stricter comparison.** MusicBrainz work and recording relationships from a pinned
  dump, read for analysis only, after confirming the licence of the fields used. T4 is judged
  against this comparison, so that data GrooveMap has not yet loaded does not count as the
  provider's contribution.

Each field and relation is reported as already present, new, conflicting, or not comparable.
A conflict is adjudicated and is not counted as new.

## Evidence

### Measurement results

| Measure | Result | What would produce it |
| --- | --- | --- |
| Sample size | 0 of 350 planned | The sample plan above |
| Coverage, by stratum | Not measured | Correct work matches over units, with request failures shown separately |
| Match precision | Not measured | Adjudicated accepted matches, with Wilson intervals |
| Ambiguity | Not measured | Tied or unresolved units over units with a candidate |
| Incremental fields | Not measured | Field-by-field comparison with both baselines |
| Incremental edges | Not measured | Counts and precision for original, cover, adaptation, and work-to-performance relations |
| Freshness | Not measured | A re-read of matched objects 30 days later, counting changes, removals, and redirects, plus the age of the newest sampled additions where the data shows it |
| Request failures | None to report; no request was made | Counts by cause |
| Observed resources | None | Requests, bytes, elapsed time, and review hours |

A 30-day re-read can show change among matched objects. It cannot show how quickly new
releases or corrections reach the provider, or find removals outside the sample.

### Known from the rights spike alone

These are published descriptions, from archived captures of different dates. None is an
observation of API responses.

- The documented API is REST with JSON and was labelled beta on 2026-11-05. It offers search
  for artists, performances, and works, and single-object retrieval of artists, performances,
  works, releases, and labels (E3).
- No bulk export, change feed, modified-since filter, or deletion feed is documented (E3).
- Keyless limits on a 2025-10-29 capture were 20 requests a minute, 200 an hour, and 1,000 a
  day on a sliding window. Keyed limits are not stated. A key is described as returning more
  data, including external recording links. That capture listed work ISWCs, performance
  ISRCs, and artist IPIs as not yet in the API (E3).
- Work documentation shows type, title, language, credits, original credits, original
  performance, `basedOn`, `derivedWorks`, and versions. Performance documentation shows title,
  performer, original flag, date, releases, several works for a medley, originals per work,
  covers, sample links, and YouTube links. Release documentation shows type, title, date,
  label, catalogue number, EAN, art, tributes, tracks, and a Discogs link. Artist
  documentation shows names, aliases, relations, members, dates, home country, comments, and
  a picture (E8).
- How often these fields are filled, and how accurate they are, is unknown.
- SHS-100K is described as a sample of works with at least 20 versions that have a YouTube
  video. It cannot stand in for general coverage (E6).

### Entity mappings

These mappings rest on documented shapes and GrooveMap's records. They are untested.

| SHS entity or relation | Nearest GrooveMap identity | Fit |
| --- | --- | --- |
| Work | None | Needs a work kind. A work must not be aliased to a master. A Discogs master groups releases, whatever the identity vocabulary's phrase "one work of record" may suggest |
| Performance, including a recording | None | Needs a decision on recordings, and on whether an unrecorded performance is a separate kind. A performance must not be aliased to a release |
| Performance-to-work | None | Many-to-many, because a medley has several works. Originals are recorded per work |
| Original performance; original and cover flags | None | Relations or attributes scoped to a work, not properties of a release |
| `basedOn`, `derivedWorks` (adaptation) | None | Directed work-to-work relation |
| Sample links | None | Documented but outside this question; not to be folded into cover or adaptation |
| Release | `catalog_items`, kind `release` | Candidate only. A Discogs link may help, and its precision and edition level are unmeasured. EAN and catalogue number can repeat across editions |
| Artist | `catalog_items`, kind `artist` | Candidate only. A name match is not identity |
| Label | `catalog_items`, kind `label` | Candidate only |
| Pictures, user information | None | Excluded (rights spike E8) |
| External media links | None | Governed by the linked service's terms. Not needed for matching |

### Provenance

Any permitted record would need at least: the provider, object type, and provider
identifier; the source URL; retrieval time; the grant or agreement version that allowed it;
the client and API version if one is exposed; a content digest; the required attribution; the
last verification time; and any removal or correction state. Each derived match would also
need its rule version, confidence, review decision, and input snapshots.

In `provider_aliases`, a match proposed by a heuristic has source `inference` and stays
evidence, not an assertion. A relation or aggregate derived from SHS data must stay traceable
to it, so that it can be withheld or purged. It must stay out of recommendation, ranking,
embedding, evaluation, and model inputs unless a grant says otherwise (rights spike E7). The
alias columns alone carry no grant, attribution, or purge state.

### Missing identity and schema prerequisites

1. A decision on a native **work** kind, and on **recording** and performance identity. ADR
   0009 leaves recordings and works undecided.
2. A `secondhandsongs` value in the closed provider vocabulary, which today has `discogs`,
   `musicbrainz`, `wikidata`, `barcode`, `catalog_number`, `isrc`, and `matrix`.
3. Storage for the work, performance, and adaptation relations above, with direction,
   cardinality, and source.
4. A decision on ISWC. It has no namespace in the vocabulary. The `isrc` namespace is
   reserved but unminted, because there is no recording entity to carry it. The provider's
   older capture listed neither code as available from its API.
5. A source of MusicBrainz works and recordings, if they are to be a baseline in production
   or a bridge to the provider. A bridge must be measured, not assumed.
6. Source and licence tagging, per-field provenance, API attribution pass-through, deletion
   handling, and exclusion from model and recommendation inputs.

### Permitted acquisition and delta strategy

**Today there is none.** Nothing may be acquired, and no refresh or delta job may be built.

If a grant arrives, the starting proposal is: API only, with an authorized client; only the
granted endpoints and fields; a rate below the granted limit, stopping on refusal without
working around it; no website or picture retrieval. With no documented change or deletion
feed, a delta would mean re-reading known objects on a schedule within quota. That would not
discover new objects reliably, so the agreement needs a delivery or discovery route for
additions, corrections, merges, and removals. Without one, the scope should stay a bounded
set of matched objects. Termination must purge according to the agreement, including derived
data and backups.

### Repository ownership

| Concern | Owner, if a later decision permits the work |
| --- | --- |
| Rights record, measurement protocol, analysis harness, identity vocabulary, decision records | `design` |
| Acquisition, parsing, source contract, and refresh | A new source-owned producer repository, following ADR 0005. It should not be added to an existing producer. Not to be created now |
| Schema and persistence compatibility | `database-schema` |
| Writes to PostgreSQL and the graph | Source-matched loader and enricher owners, to be decided with the producer |
| Identity jobs, public API, and attribution pass-through | `catalog-api` |
| Display and tool surfaces | `graph-explorer` and `mcp-server` |

No provider record or fixture derived from one should be committed to a public repository
unless the grant expressly allows it. An authorized run should publish only the aggregates
the grant permits.

### Resource estimates

These are planning arithmetic, not observations or a quote. The per-unit cap is an
assumption for this estimate: 7 requests (1 search, up to 3 performance reads, and up to 3
work reads), with no pagination and no reads of other versions. The real number needed is
unknown, and T4 may need more reads to verify relations.

| Item | Estimate |
| --- | --- |
| Initial requests | At most 350 × 7 = 2,450 under the cap |
| Time at the older keyless limits | 2,450 requests need three 1,000-request daily windows, so a little over 48 hours at the earliest. This sizes the job only; keyless use is not permitted |
| 30-day freshness re-read | At most 2,100 more if all six object reads per unit are repeated, again three daily windows |
| Human adjudication | At an assumed 3 minutes per unit, 17.5 hours, plus 3.5 hours for the 20% second review |
| Storage and compute | Response sizes are unknown. No new production infrastructure is planned for a 350-unit analysis |
| Full load and ongoing refresh | Not estimable: the intended object count, keyed limits, and delivery route are unknown |
| Licence cost | Unknown. No commercial price is published, and the academic fee has no published amount |

### Failures and selection limitations

- The acceptance criteria's measurements could not be made. This is the main failure of the
  spike, and its cause is access rights.
- The plan covers dated Discogs masters in 10 genres. It omits releases with no master,
  undated masters, Classical, Stage & Screen, Non-Music, Children's, Brass & Military, and
  music that Discogs does not catalog. Classical needs its own composer-and-work design.
- One track per master says nothing about whole-album coverage. The track choice is not
  weighted toward songs with many versions, so covers may be rare in the sample.
- Equal cell sizes support comparison between strata. Per-cell intervals at 25 units are
  wide, and a per-group result at 75 units is still approximate. A run should report
  intervals on T3 and not read a point estimate near a threshold as settled.
- T1 may be undecided if fewer than 73 test-split matches are accepted. Enlarging the sample
  after seeing results needs a recorded, pre-specified extension rule.
- The booster selects on title script only. It does not represent non-Latin-language music.
- The mappings and estimates rest on archived documentation that may differ from the live
  service.

## Verdict

**NO-GO**, because access is blocked.

GrooveMap has no permitted way to obtain a sample, so coverage, match precision, ambiguity,
incremental value, and freshness are all **not measured**. This is not a finding that
SecondHandSongs covers too little, matches poorly, or adds no value. No threshold from T1 to
T6 was tested. T0 is unmet.

## Recommendation

1. Close this measurement as blocked. Give `gm-design-q9y0` the result "rights unmet,
   coverage unknown", and do not let it treat the missing measurement as evidence either way.
2. Send no request to the provider, use no key, and do not substitute a scraped, keyless,
   browser-collected, or SHS-100K sample.
3. Add no client, ingestion, schema value, provider alias, or provider-derived fixture.
4. Unblocking is the operator's decision. This spike authorizes no contact, application,
   acceptance of terms, or purchase. If the operator chooses to proceed:
   1. Decide whether to approach the provider, and in whose legal name. Consider legal review
      first.
   2. Have a person check the pages and questions listed under
      [unknowns that need a person](gm-design-ftwk-secondhandsongs-rights.md#unknowns-that-need-a-person).
   3. To unblock **measurement only**, obtain written authorization for a bounded evaluation
      that meets T0: the legal entity and term, allowed endpoints and fields, quota enough for
      the sample and re-read, an exception for the authorized API client to the scripted-access
      bar, local storage and its deletion date, reviewer access, and publication of
      aggregates. If matching is to use any model, the grant must name that use. Otherwise
      matching stays deterministic and manually reviewed.
   4. To unblock **ingestion or product use**, obtain a commercial licence that also settles
      the agreement column of E9 in the rights spike. An evaluation grant does not do this.
5. After a grant, check it against this protocol, fix the thresholds and request cap, and run
   the measurement under a new or reopened bead. Record every departure. Ask for the
   identity and schema decisions above only if the results justify them.
