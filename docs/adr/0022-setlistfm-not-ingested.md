# ADR 0022: setlist.fm is not ingested

- Status: Accepted, 2026-11-30. Verdict: **NO-GO**
- Decision bead: `gm-design-6b1k`, epic `gm-design-vlez`

This record applies an engineering reading of public terms. It is not legal advice.

## Context

setlist.fm was evaluated as a source of concert dates, venue locations, and songs performed
live. This decision rests on two spike records:

- [setlist.fm acquisition and reuse boundaries](../spikes/gm-design-235o-setlistfm-rights.md)
  (`gm-design-235o`) returned **NO-GO** on ingestion under the published terms.
- [setlist.fm coverage and identity fit](../spikes/gm-design-qozh-setlistfm-fit.md)
  (`gm-design-qozh`) is **BLOCKED** on access rights. Nothing was measured.

The rights spike set the bar for GO: published terms, or a written agreement already held, that
permit commercial use, persistent storage, derived data, redistribution through GrooveMap's
API, and a usable update path. No written agreement is held. The published terms do not meet
the bar.

All statements about setlist.fm below come from those two records. Their evidence is dated
2026-11-30, and the rights spike's retrievals are stamped 2026-12-01 UTC. This decision made no
request to the provider and did not check the terms again.

**Evidence disclosure.** The rights spike retrieved the Terms of Use with `curl` before its
author had read the clause that prohibits retrieval by any program or automatic tool. After
reading it, the only further request to a `www.setlist.fm` page was the API terms link that the
API documentation names. The spike also read `robots.txt` and the `api.setlist.fm`
documentation; its [Method](../spikes/gm-design-235o-setlistfm-rights.md#method) lists every
request. On 2026-11-30 the operator decided to merge that evidence with this disclosure, and to
record the measurement as blocked with no provider requests. Those two decisions do not accept
the provider's terms or approve any later retrieval.

## Decision

**NO-GO.** GrooveMap does not ingest setlist.fm data.

### Rationale

The first three reasons come from the published terms, and each is enough on its own. Details
and quotations are in the rights spike's
[evidence](../spikes/gm-design-235o-setlistfm-rights.md#evidence).

1. **Storage.** Only cached copies "for short periods" may be kept, with no stated duration, and
   data must go to end users on the licensee's website immediately on receipt. That rules out a
   catalog, graph, search index, or accumulated history.
2. **Redistribution and derived data.** The license is non-transferable and non-sublicensable
   and bars distribution and derivative works, apart from the immediate, as-is, attributed
   display. No right is stated for GrooveMap's API, MCP server, exports, or self-hosted
   deployments, or for identity links, graph edges, aggregates, recommendations, or machine
   learning.
3. **Commercial use.** The published API license is non-commercial only. GrooveMap's
   [licensing model](0003-agpl-commercial-licensing.md) allows for commercial use, which would
   need a separate arrangement. Paying for or being approved for commercial use would not by
   itself clear reasons 1 and 2.
4. **No usable update path is established.** A `lastUpdated` search is documented, but no
   deletion or merge feed, tombstone, redirect, or purge duty is stated, and the search is not
   a license to keep a synchronized copy.
5. **Value is unmeasured.** There is no sample. Coverage, match precision, ambiguity, duplicate
   rate, incremental value, freshness, and operational feasibility are all unknown. Nothing
   shows that the value would justify an integration, and nothing shows that it would not. This
   NO-GO is **not** a finding that setlist.fm has low coverage or poor data.

The documented identifiers also leave work that a license would not remove. Artists carry a
provider-asserted MusicBrainz `mbid`, which would still need the evidence rules of
[ADR 0009](0009-native-identity-and-provider-aliases.md). Venues have no MusicBrainz place ID,
songs have no song, work, or recording ID, and no cross-artist concert ID is documented.

### Allowed data and use scope

GrooveMap's approved scope for setlist.fm is **empty**:

| Activity | Decision |
| --- | --- |
| API calls with any key, including a test or public key; account registration; accepting the terms | Not approved |
| Website scraping or any other substitute acquisition path; dumps | Not approved; no dump is documented |
| Storage or caching, including research samples, test fixtures, backups, and logs of provider data | Not approved |
| Identity links, provider aliases, graph data, aggregates, recommendations, embeddings, or machine learning from provider data | Not approved |
| Redistribution through any API, MCP server, export, dataset, or deployment | Not approved |
| Measurement sampling | Not approved; blocked |
| Images and other media, user information, names, logos, and marks | Not approved; user endpoints and fields stay excluded even if the provider is reopened for catalog data |
| Outreach, purchases, or agreements | Not approved |

The terms appear to contemplate one use: a non-commercial, non-retaining, live display with
attribution. This record does **not** approve it. It would be a different product from
ingestion and needs its own decision (see [Reopening this provider](#reopening-this-provider)).

The two spike records remain as documentation: they hold short quotations and summaries of
public terms and documentation, and no catalog data from the provider.

### What GrooveMap does instead

**Nothing is added.** GrooveMap gets no concert, venue-performance, or performed-song data from
this decision, and no replacement provider is chosen. The product does not gain the capability
this evaluation was about. Existing sources and their handling are unchanged by this record.

Two ideas are noted and **not approved**:

- A link out to setlist.fm using only URLs from MusicBrainz's "setlist.fm" relationship types.
  It would be a MusicBrainz data decision that imports no setlist.fm content. It first needs a
  check of the relationships' license category, their coverage, whether current MusicBrainz
  ingestion keeps them, and a product decision that a link is wanted. A stored link is not
  permission to fetch the page. Counting these links does not measure setlist.fm coverage.
- Concert or venue data from another source, including MusicBrainz events. Neither spike
  evaluated this, so it needs its own rights, value, and identity assessment.

No source repository under [ADR 0005](0005-source-owned-catalog-ingestion.md), producer,
contract, schema, stored field, identity provider or entity kind, fixture copied from provider
data, or endpoint is created. No implementation work is filed.

## Costs

| Item | Cost |
| --- | --- |
| This decision | No money spent, no account or key obtained, no provider request, and no product change or running cost |
| Non-commercial API access | The API documentation says it is "only free for non-commercial projects". The provider reserves the right to charge at any time |
| Commercial arrangement | **Unknown.** No price, plan, or agreement text was found |
| Rate limit and quota | **Unknown.** No numeric API limit is stated, so acquisition time cannot be estimated |
| Measurement, if authorized (planning figures for a design that was never run) | 405 to 2,025 first-pass setlist requests, excluding retries, review lookups, and any extension of the draw; up to 2,025 more if a freshness pass repeats the bounded pages; about 20 reviewer-hours for artist pairs, assuming two reviewers at 1.5 minutes per pair, before disagreements |
| Venue, grouping, and baseline review; storage, compute, delta volume, production capacity | **Unknown** |
| Legal and operating obligations on acceptance | The terms include indemnification, a liability cap, US arbitration, a class-action waiver, attribution duties, and provider rights to change or revoke the API without notice |

See the fit spike's [resource estimates](../spikes/gm-design-qozh-setlistfm-fit.md#resource-estimates).

## Ownership

Under [ADR 0001](0001-repository-ownership-boundary.md), `design` owns this decision and the two
spike records. The maintainer (operator) alone may approach the provider, accept its terms,
obtain a key, commit GrooveMap to an agreement, spend money, or reopen this decision. No other
repository has work from this record.

If a later decision is a full GO, ownership would need confirmation along these lines. This
assigns nothing now:

| Area | Candidate owner |
| --- | --- |
| Acquisition and source contracts | A source-owned ingestion repository (ADR 0005), not created now |
| Persistence | `database-schema` |
| Shared identity handling | `python-libraries` |
| Shared identity vocabulary and architecture | `design` |
| Public API and attribution output | `catalog-api` |
| Composition and per-operator configuration | `deployment` |
| Event grouping, expiry and purge, MCP and graph exposure | Open; no owner proposed |

## Unresolved operator decisions

All of these are open. They carry over from the rights spike's
[open operator questions](../spikes/gm-design-235o-setlistfm-rights.md#open-operator-questions)
(1 to 9) and the fit spike (10). Some are decisions for the operator. Others are facts that
only the provider, or a person reading further pages in a browser, can supply. Listing them
approves no outreach or retrieval.

1. Should anyone contact setlist.fm for a written agreement, and who may speak and commit for
   GrooveMap?
2. Is any intended GrooveMap use commercial under the terms' "primary purpose" of deriving
   revenue test, now or under commercial licensing?
3. Would GrooveMap count as a product or service "that competes with" the provider's? The term
   is undefined.
4. What are the price, numeric rate limit, daily quota, and higher-volume options?
5. How long is a "short period" of caching, and may backups, logs, or research samples hold
   data?
6. May self-hosted operators each obtain a key to run GrooveMap code? Sharing a key is barred.
7. How are deletions, merges, duplicates, medleys, and special song entries handled?
8. Do the privacy policy or the API application form add conditions? Neither was read.
9. May research tooling retrieve the provider's legal and help pages, or must a person read
   them in a browser? The retrieval clause is broad.
10. Are the proposed [decision thresholds](../spikes/gm-design-qozh-setlistfm-fit.md#proposed-decision-thresholds)
    (T0 to T8) and the 405-artist [sample design](../spikes/gm-design-qozh-setlistfm-fit.md#sample-design-not-run)
    acceptable, subject to what a written permission allows?

## Reopening this provider

Only the operator reopens it. Read the live terms again first; the evidence here is dated.
Reading them must follow the answer to question 9 (until then, a person reads them in a
browser). A key, a non-commercial project, or a paid plan reopens nothing on its own, and
neither does a change in the published terms until the operator reviews it against the GO bar.

Reopening has two steps, because the rights needed to measure differ from the rights needed to
ingest. One agreement may grant both. Each licence must be written and must name what it
permits; silence is not permission.

### Licence A: research permission, to reopen measurement

It must expressly cover:

- the proposed sampling;
- what may be retained (responses, IDs, `versionId`, review labels), where, for how long, and in
  which backups and logs, and the purge duty;
- deriving aggregate statistics **and publishing them** in this public repository;
- identity matching against MusicBrainz and GrooveMap identities, and human review;
- the request volume and rate, and a repeat pass at least 28 days later; and
- how the competing-product and commercial-use clauses apply.

With it, the operator may accept the applicable terms and obtain the project's own key, kept out
of the repository and not shared. If the licence does not permit keeping what reproducibility
needs, the measurement reports that limit and does not keep the data.

### Licence B: ingestion agreement, needed for any ingestion GO

It must expressly cover:

- the permitted commercial and non-commercial uses;
- persistent storage, backups, and retention length;
- normalization, identity links, graph edges, aggregates, and any recommendation or
  machine-learning use;
- redistribution through GrooveMap's API, MCP server, and self-hosted deployments;
- key issuance for operators;
- rate limits and bulk or delta acquisition;
- correction, deletion, merge, and termination duties;
- attribution outside HTML, and that the API attribution rule (a link to each record's URL)
  controls over the general rule limiting links to the home page;
- the exclusion or handling of user data;
- the competing-product clause;
- price; and
- research sampling.

### Replan entry

This record leaves no standing implementation or measurement task. Reopening starts new
planning in `design`:

1. The operator answers questions 1 to 3 and decides whether to seek Licence A, Licence B, or
   both.
2. With Licence A in hand, plan one new bounded measurement task. Fit the sample design to the
   written limits, review the live documentation and thresholds, fix the thresholds and pin the
   sampling frame, and only then make requests.
3. A later decision record may state GO only if Licence B is held and thresholds T0 to T8, as
   fixed before the run, are met. It amends or supersedes this one. Implementation work is filed
   in owning repositories only after that GO and after ownership, the identity and schema
   [prerequisites](../spikes/gm-design-qozh-setlistfm-fit.md#missing-identity-and-schema-prerequisites)
   (a `setlistfm` provider; venue, concert, setlist, and performed-song modeling; and
   provider-driven expiry and purge) are settled.

A **live, non-retaining display** is outside both steps. Considering it is a separate product
decision. Before it could be approved, the operator would have to want it, accept the terms,
obtain a key, and resolve questions 2, 3, 5, and 6, along with any conditions found under
question 8.

## Consequences

- The catalog stays free of data with retention, redistribution, and commercial limits that its
  stores and public surfaces cannot honor.
- GrooveMap has no concert or performed-song evidence from setlist.fm, and still does not know
  how much it would have added.
- Both spike records stay in place. The fit spike must not be cited as measured support for or
  against the provider.
