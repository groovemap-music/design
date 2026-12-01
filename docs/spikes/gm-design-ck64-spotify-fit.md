# Spike: Spotify coverage and identity fit

Measurement status: **BLOCKED** on access rights. Nothing was measured.  
Verdict: **NO-GO**. It follows from the rights verdict, not from any coverage, precision or
freshness result. This record is no evidence that Spotify's coverage or identity fit is
good or poor.  
Recorded: 2026-11-30  
Spike: `gm-design-ck64` (epic `gm-design-gju5`)  
Depends on: [Spotify acquisition and reuse boundaries](gm-design-n66m-spotify-rights.md)
(`gm-design-n66m`), called "the rights spike" below

This is an engineering record, not legal advice.

## Question

What would Spotify add to GrooveMap in Streaming links, catalog identifier matching and
service-specific availability, judged as a targeted service integration rather than a bulk
catalog mirror? How accurately would its records match GrooveMap's catalog entities, how
fresh would the added data be, and what would it cost to get and keep?

## Method

### What was done

- Read the merged rights spike. Its verdict is NO-GO, and it marks coverage and fit
  measurement against the Web API as blocked.
- Followed the operator's decision of 2026-11-30: record this measurement as blocked, with
  no API use.
- Read GrooveMap's own contracts in this repository:
  [ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
  [ADR 0009](../adr/0009-native-identity-and-provider-aliases.md),
  [ADR 0014](../adr/0014-cross-catalog-edition-candidates.md), the
  [identity](../../taxonomy/identity/README.md) and
  [identifier](../../taxonomy/identifiers/README.md) vocabularies, and the
  [repository catalog](../../catalog/repositories.json).
- Wrote down the measurement that would be run, with its thresholds.

No request of any kind went to Spotify: not to its APIs, website, documentation or embed
services, and not for a data dump. No key or token was used, public test keys included. No
account was created or used, and nothing was bought. No third-party copy of Spotify data
was read. No sample was drawn from any catalog, and no match, coverage count or
substitute figure was produced. There were no production writes and no product code.

Every statement here about Spotify's eligibility, endpoints, quotas, rights or attribution
comes from the rights spike, which gives an evidence date of 2026-11-30 US Pacific
(2026-12-01 UTC). **This spike did not re-verify any of it.** The thresholds and the sample
design below are GrooveMap proposals, not provider facts.

### Proposed decision thresholds

These were written with no Spotify measurement data in hand, so no result could have shaped
them. None was evaluated. They are proposals for the operator to accept or change before
any later run, and changing one after results are seen would make that run exploratory.

| Gate | Measure | Proposed bar |
| --- | --- | --- |
| G0 Rights, a precondition | Written permission for the measurement and for the intended use | Every item in [What would unblock it](#what-would-unblock-it) is settled. If not, no request is made and G1-G6 are not evaluated |
| G1 Match precision | Adjudicated-correct matches ÷ automatically accepted matches, pooled over all accepted matches | At least 99%, with a 95% Wilson lower bound of at least 98%. That takes at least 189 accepted matches even with no error; with fewer, the result is inconclusive |
| G2 Ambiguity | Queries with more than one surviving candidate ÷ queries with at least one | At most 5%. Ambiguous queries are never auto-accepted |
| G3 Coverage | Releases with one verified Spotify link ÷ releases sampled, in barcode-bearing strata, population-weighted | At least 30% in the primary market |
| G4 Incremental value | Releases that gain a verified link not already available from a licensed source GrooveMap may use | At least 10 percentage points of the sampled population. If no baseline is permitted, G4 is inconclusive and cannot pass |
| G5 Freshness | Accepted links re-checked 30 days later that no longer resolve or now name a different product | At most 1%, and every retained value can be refreshed or deleted within the age limit the permission sets |
| G6 Resources | Requests for the sample, the re-check and the projected targeted use | Within a quota stated in writing, using at most 50% of it. An unstated quota fails |

A later GO would need G0, G1, G2, G5 and G6, and at least G3 or G4 for the feature being
proposed. It would be a GO for a targeted integration only, never for a bulk mirror.

### Sample design, not drawn

**Exact sample size: 0.** The design below calls for 1,200 releases. None was selected or
queried.

- **Frame:** release-kind catalog items from one pinned GrooveMap catalog snapshot with a
  current Discogs alias. A later run pins the snapshot date and a digest of the sorted
  Discogs release ids before it selects anything. Neither is pinned here, because no frame
  was built.
- **Strata:** barcode presence (a `barcode` alias after the identifier vocabulary's
  `digits_only` rule: present or absent) × release year (before 1990, 1990-2009, 2010 or
  later, unknown). That gives 8 strata.
- **Allocation:** 150 releases per stratum. A smaller stratum is taken whole, its shortfall
  is reported, and nothing is moved to another stratum.
- **Selection:** within each stratum, order releases by the SHA-256 of
  `gm-design-ck64:v1:<discogs_release_id>` (UTF-8, hexadecimal, ascending) and take the
  first 150. The same frame gives the same sample.
- **Weights:** each stratum is weighted by its share of the frame. Report every stratum on
  its own as well as the weighted total.
- **No replacement:** failed, empty, ambiguous and rate-limited queries stay in the
  denominator and are counted by cause.
- **Markets:** US as the primary market, then GB, DE, JP and BR for availability. This list
  is a proposal, fixed before any run. It is not a claim about where Spotify operates.
- **Expected uncertainty:** at 150 releases, a proportion near 50% has a 95% half-width of
  about 8 percentage points in one stratum. The weighted total's interval depends on the
  stratum weights and must be computed from the run.

### How each result would be measured

| Contribution | Procedure |
| --- | --- |
| Identifier matching, barcode-bearing strata | Search albums with the `upc:` filter, using the release's first barcode in source order after `digits_only`. Compare it with the returned `upc` and `ean`. Report exact string matches and matches that differ only by leading zeros separately |
| Matching without a barcode | Text search on title and primary artist, reading at most the first 5 candidates. These matches are `inference` evidence and are never auto-accepted; they report candidate recall and review burden only |
| Match precision | Two people adjudicate every accepted match against the release's own evidence (barcode, label, catalogue number, year, track count) as `same product`, `same work, different edition`, `wrong` or `cannot tell`. Only `same product` counts as correct. Disagreements and `cannot tell` are reported and count against precision. No AI or model adjudicates, because the rights spike records a ban on AI ingestion of Spotify Content |
| Ambiguity | Count candidates that survive identifier and descriptor checks. Report the tie distribution, and never break a tie by id order, which ADR 0014 found inflates recall |
| Streaming links | For each accepted match, whether an album link is returned and verified |
| Availability | Ask for each accepted match once per proposed market. Report `available`, `unavailable` and `unknown` separately; a failed or market-less request is `unknown` |
| Incremental fields and edges | Compare accepted matches with a licensed baseline and count only values GrooveMap does not already hold from a permitted source |
| Freshness | Re-check every accepted match after 30 days and count unchanged, changed, gone and unknown |
| Cost | Log requests, 429 responses with their reason and `Retry-After`, wall-clock time and adjudication hours |

Running this analyzes Spotify Content, which the rights spike records Developer Policy III
as banning "for any purpose", including benchmarking. An account and a key would therefore
not be enough to run it.

## Evidence

### Why it is blocked

All of these come from the rights spike.

| Blocker | What the rights spike records |
| --- | --- |
| The measurement itself | Its verdict table marks coverage or fit measurement against the Web API **Blocked**: it needs terms acceptance, an account, Premium and credentials, and Developer Policy III bans analyzing Spotify Content, including benchmarking |
| Keeping the results | Developer Terms IV limits stored content and compilations to what is strictly necessary and bans indefinite storage. Spotify IDs, URIs and URLs have no carve-out, so a retained match table is assumed to be Spotify Content |
| Using the integration | Developer Policy III bans a product integrated with content from another service. GrooveMap exists to join services |
| AI and graph features | Spotify Content may not be analyzed or ingested into a model, which reaches embeddings, graph analytics, `mcp-server` responses and model-assisted review |
| Development Mode | Needs an app owner with Premium, allows 5 allowlisted users, and is not a foundation for a business. The reduced endpoint set has no batch reads, and search returns at most 10 results |
| Extended quota mode | Organizations only: a registered business, a launched service, at least 250k monthly active users and other criteria; approval is discretionary. Nothing the rights spike held shows GrooveMap qualifies. Passing review alone would not grant the missing rights |
| Bulk access | No dump, feed or replication service appeared in the pages the rights spike read. That is not proof that no partner feed exists |

### What is known about measurability

These describe documentation as the rights spike reports it. None was tested.

| Topic | Known from the rights spike | Not known |
| --- | --- | --- |
| Identifiers | Track and album references document `external_ids` with `isrc`, `ean` and `upc`; search has `isrc:` for tracks and `upc:` for albums. `external_ids` was removed from Development Mode and restored in March 2026 | Fill rate, accuracy, duplicates, and whether search results carry the identifiers without a further read |
| Links | Content shown must be attributed and linked back to the matching artist, album, track or playlist | How many GrooveMap entities have a counterpart to link to |
| Availability | Without a `market` or a user's country, content is treated as unavailable. `available_markets` is deprecated, and Development Mode lost it along with the markets list. Probing one market at a time is the rights spike's **inference** | Whether that probing works, and any actual availability |
| Missing endpoints and fields | New uses cannot use Audio Features, Audio Analysis, Recommendations or Related Artists, among others. Development Mode also lost album `label` and `popularity` fields | Whether existing Development Mode integrations have received the 2026 changes; its sources conflict |
| Quotas | A rolling 30-second rate limit and, in Development Mode, quota buckets | Every numeric limit and bucket size |
| Freshness | No indefinite storage; reasonable efforts to show current data; honour cache headers and ETags | Any maximum age or refresh interval, and how often links or identifiers change |
| Attribution | Spotify marks, link-back, unaltered metadata and art, and design rules for placement beside other services | How the terms apply to GrooveMap's side-by-side views, which needs Spotify's or legal review |
| Cost | No per-call or licence fee was found, which does not promise free commercial use; Development Mode needs paid Premium | Price and terms of any separate agreement, and the cost of compliance |

### Measurement results

"Not measured" means there is no value. It does not mean zero.

| Required result | Value |
| --- | --- |
| Sample selected and queried | 0 releases of the 1,200 designed; 0 requests |
| Per-stratum and weighted coverage | Not measured |
| Match precision | Not measured (no accepted matches, so it is undefined) |
| Ambiguity and tie distribution | Not measured |
| Streaming links gained | Not measured |
| Service-specific availability, any market | Not measured |
| Incremental fields and edges | Not measured |
| Freshness and 30-day change | Not measured |
| Observed requests, throttling, time and review hours | Not measured |
| Thresholds G1-G6 | Not evaluated. G0 is not met |

### Incremental fields and edges that would be counted

These are what a run would count. None is established as obtainable or permitted.

| Candidate addition | Kind | Counted only if |
| --- | --- | --- |
| Outbound link from a release to a Spotify album | New field or edge | The match is accepted and the licensed baseline has no such link |
| Spotify album id for a release | New provider alias | As above; the provider does not exist in the vocabulary today |
| Per-market availability with an observation time | New field with a market dimension | The market request succeeded |
| Agreement with a barcode GrooveMap already holds | Corroboration, **not** a new field | Reported separately from increments |
| A barcode or ISRC GrooveMap lacks | New alias evidence | It comes from an accepted match made on other evidence, so it did not confirm itself |

### Entity mappings

Proposed hypotheses for a later run. No mapping was tested.

| Spotify object | GrooveMap counterpart | Fit and risk |
| --- | --- | --- |
| Album | `release` | At best a shared barcode on one digital product. A streaming album is not evidence of any physical pressing, so it must not merge or distinguish Discogs editions |
| Album | `master` | The rights spike documents no grouping object or identifier equivalent to a master. Linking at master level would be GrooveMap's inference |
| Track | None | ADR 0009 leaves recordings and works undecided as native kinds. ISRC identifies a recording, so a track match has nowhere correct to attach |
| Artist | `artist` | The rights spike documents no shared artist identifier. Matching would rest on names and release context, with homonym risk |
| Label | `label` | No label object is established. The album `label` field is deprecated and absent in Development Mode |
| Playlists and user data | None | Out of scope; none was or would be ingested |

### Provenance a permitted run would need

For every Spotify-derived value: the acquisition path and permission it came under, the
request type, market, time observed, the query identifier and its source, the match rule
and its version, the adjudication outcome, a refresh-or-delete deadline, and a marker that
purge can follow into caches, backups, derived tables and anything already served. These
records would stay isolated from other providers' data. Raw responses would be kept only as
long as the permission allows, and nothing from Spotify would be committed to a repository.

### Missing identity and schema prerequisites

Each is a gap, not a task. This spike proposes filing none of them while the verdict
stands.

- `spotify` is not in the closed `provider_aliases` provider vocabulary. Adding it is a
  vocabulary change and consumer re-vendoring.
- There is no recording kind, so track and ISRC matching has no native target. The `isrc`
  provider exists as an identifier namespace; that does not supply the entity.
- The identifier vocabulary routes the raw Discogs `ISRC` type to `other`, which mints no
  alias.
- A matched alias would have source `inference`. ADR 0014 records that identity resolution
  does not filter on source, so an unreviewed match written to `provider_aliases` would be
  served as identity. Candidates need a place outside that table.
- No comparison rule for UPC against EAN is part of the identifier vocabulary. Leading-zero
  matching above is a measurement rule only.
- No contract in this spike's reading models availability by market and observation time.
- Alias validity intervals keep history. That conflicts with deleting all Spotify Content
  on termination, and no per-field purge reaching derived data and backups was established.
- Nothing established here keeps one provider's values out of embeddings, graph analytics,
  MCP responses, exports and the public API.

### Acquisition and delta strategy

**No acquisition or delta path is permitted for GrooveMap today.** There is no bulk load,
targeted lookup, refresh or backfill.

If written permission ever allowed one, the shape to evaluate is a targeted lookup: query
one release only when a feature needs it, by barcode first, with no catalog sweep. There is
no delta feed in the rights spike's evidence, so freshness would come from re-reading each
retained item before its deadline, honouring cache headers, ETags and `Retry-After`.
Failure to refresh would remove the value rather than keep a stale one, and termination
would purge all of it. Whether any of this is allowed is for the permission to say.

### Repository ownership

No repository gets work from this spike. If a permission reopened the question, these are
the proposed owners, to be confirmed by a new decision record:

| Concern | Proposed owner |
| --- | --- |
| Rights decision, ADR and identity vocabulary | `design` |
| Isolated tables, deadlines and purge support | `database-schema` |
| Targeted lookup, matching, refresh, purge and serving boundaries | `catalog-api` |
| Shared identity helper and re-vendoring | `python-libraries` |
| Attribution, link-back and display | `graph-explorer` |
| Keeping Spotify Content out of AI-facing tools | `mcp-server`, and `catalog-api` at its source |
| Keeping it out of analytics and embeddings | `analytics-engine`, and any other computing owner |
| Runtime configuration and credential delivery, with private policy in `infra` | `deployment`, `infra` |

No `spotify-ingestion` repository is proposed. ADR 0005's source-owned producers fit a bulk
source, and no bulk path is established.

### Resource estimates

These are arithmetic on the sample design, not observations. Real endpoint behaviour could
change them.

| Item | Estimate | Assumption |
| --- | --- | --- |
| Primary-market pass | 1,200 to 7,200 requests | One search per release, plus 0 to 5 album reads each, with no batch reads. Retries and paging excluded |
| Four more availability markets | 0 to 4,800 further requests | At most one accepted match per release, one request per market (1,200 × 4) |
| 30-day re-check | Up to 6,000 requests | At most one accepted match per release, across 5 markets (1,200 × 5) |
| Elapsed time | Unknown | No numeric rate limit or quota is published |
| Human adjudication | Up to 80 person-hours | At most 1,200 accepted matches, two reviewers, an assumed 2 minutes each. Disagreement handling excluded |
| One whole-catalog pass, for scale only | At least 19.4 million searches per market | One request per release in the 19.4 million-release dump cited by ADR 0014. A mirror is not proposed |
| Storage and compute | Not estimated | Retention is not permitted, and no response sizes were observed |
| Engineering and compliance | Not estimated | Attribution, user terms, purge, refresh, isolation and security work |
| Money | Not established | See the cost row under [What is known about measurability](#what-is-known-about-measurability) |

### Failures and selection limitations

- **The measurement did not run.** Every result the bead asks to have measured is missing.
- **The rights evidence is inherited and has its own defects.** The rights spike reports
  that its scripted retrieval may not have been permitted under the User Guidelines, and
  that one `robots.txt`-excluded page was requested and deleted unread. An AI agent did
  that research, and it asks for a person to re-verify the quoted clauses in a browser.
  This spike has no record that this has happened.
- **Terms may have changed** since the rights spike's evidence date, and it lists what it
  did not read, including terms outside the US.
- **The sample design is untested.** Stratum sizes, how many releases carry a barcode, and
  whether G1's 189 accepted matches are reachable are all unknown.
- **The frame would favour what GrooveMap already knows.** It starts from Discogs releases,
  so it cannot count albums that exist only on Spotify, and it says nothing about
  MusicBrainz-only items. Barcode-bearing results would not carry over to releases without
  one, to digital-only releases, or to non-US markets that were not asked.
- **Strata omit possible drivers** such as format, release country, genre and script. A
  later run should report them descriptively and not claim per-group precision.
- **The thresholds are uncalibrated.** They rest on product judgement, not on a pilot.

## Verdict

**NO-GO.**

| Contribution | Measurement | Integration |
| --- | --- | --- |
| Streaming links through the Web API | BLOCKED | NO-GO on current terms |
| Catalog identifier matching | BLOCKED | NO-GO on current terms |
| Service-specific availability | BLOCKED | NO-GO on current terms |
| Bulk catalog mirror | Not part of this measurement | NO-GO |
| Audio features, audio analysis, recommendations | Not part of this measurement | NO-GO; closed to new uses |
| Spotify links obtained from another source | Not run | Not decided |

The NO-GO means GrooveMap has no established right to measure or use this data. It does not
mean Spotify's contribution was found to be small, inaccurate or stale.

## Recommendation

1. Close this measurement as blocked. File no ingestion, matching, enrichment or schema
   work from it.
2. In `gm-design-ygrd`, record that no coverage, precision, ambiguity or freshness
   evidence exists. Do not weigh the missing result either for or against Spotify's data
   quality. The NO-GO rests on the rights verdict.
3. Do not fill the gap with scraping, third-party Spotify dumps, public test keys, a
   personal account or an invented sample.
4. Treat a count of Spotify URL relationships in MusicBrainz core data as a separate,
   clearly labelled measurement that **was not run**. The rights spike says it should wait
   for its operator question 3. It would measure MusicBrainz's links, not Spotify's
   catalog, availability or correctness, so it could not pass G1, G3 or G5.
5. If the conditions below are met, open a new spike. Review terms and endpoints again,
   have the operator accept or change the thresholds and markets, pin the frame, and only
   then draw the sample.

### What would unblock it

One of two events is needed first: **written permission from Spotify** (the rights spike's
"Separate Agreement" is a signed one), or **a material change to the public terms** that
removes the blocking clauses. An account, a Premium subscription, a key or a passed quota
review is not enough on its own.

For the measurement, the permission or changed terms must cover:

| Must be allowed or stated | Why |
| --- | --- |
| Analyzing Spotify Content to measure coverage, match accuracy, ambiguity and change | The measurement is analysis and benchmarking |
| Automated lookups by UPC, EAN and text, in the named markets, with a stated quota | The sample and G6 depend on it |
| Combining results with other providers' catalog data | Matching is that combination |
| Keeping ids, links, match outcomes and provenance, with a stated maximum age and deletion rule, including backups | Reproducibility, the 30-day re-check and purge |
| Publishing aggregate results in this public repository | The artifact reports derived figures |
| Who may handle the data, including whether AI agents or tools may | The current terms ban AI ingestion; without express permission, only people handle it |
| An access path with its eligibility, endpoints and fields | Neither public quota mode is an established route |

Integration would further need express rights to show Spotify results beside other
services, serve them through `catalog-api`, and decide on MCP, export, analytics and
embedding use, plus a settled answer on commercial use. A permission limited to the
measurement would unblock the measurement only. The rights spike's integration verdict
changes only with written permission that covers combining providers, retention,
redistribution through GrooveMap's API, and the analytic and AI uses, or with a material
change to the public terms.

The operator actions this needs, in order:

1. Decide the rights spike's open question 4: whether to ask Spotify for a separate
   agreement. The epic excludes external outreach, so no agent may start it.
2. Settle its questions 1 and 5: how the terms may be researched and re-verified, and
   whether anyone has already accepted the Developer Terms for GrooveMap.
3. Supply the eligibility facts in its question 2.
4. Have legal review confirm that the permission covers the table above.
5. Only then, provide an account and credentials under that permission.

Question 3, on links from other sources, governs only the separate MusicBrainz count and
link display. Answering it would not unblock this measurement.
