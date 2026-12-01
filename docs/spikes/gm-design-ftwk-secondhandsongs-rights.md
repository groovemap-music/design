# Spike: SecondHandSongs acquisition and reuse boundaries

Status: NO-GO today. No SecondHandSongs data may be acquired for GrooveMap without written
authorization from the provider, and none has been requested or granted.  
Evidence date: 2026-12-01 UTC (2026-11-30 US Pacific). The provider pages were read as
Internet Archive captures, the newest of which for the terms is dated 2026-11-05.  
Spike: `gm-design-ftwk`  
Related: `gm-design-kbki` (coverage and identity fit), `gm-design-q9y0` (ingestion decision),
[provider licensing and commercial use](../research/provider-licensing.md)

This is a reading of published terms for an engineering decision. It is not legal advice.

## Question

Under which licence and access method may GrooveMap retrieve, store, derive from,
redistribute, and commercially use SecondHandSongs data? What attribution, deletion, update,
rate, approval, and cost duties apply? The data of interest is musical works, performances
(including recordings), releases, and the original, cover, and adaptation relations between
them. Metadata, images, user information, derived data, and service terms are separate
questions.

A GO requires published terms, or an accepted agreement, that permit GrooveMap's intended
use: retrieval through a supported path, local storage, public display and API
redistribution, and commercial use.

## Method

Only official provider material, the Creative Commons legal code, and GrooveMap's own
records were used. No account was created, no form was submitted, no terms were accepted, no
payment was made, nobody was contacted, no API key was used (including the sample key printed
in the access documentation), no data API call was made, and no catalog record or dataset file
was retrieved.

### Requests to the provider's site

All three requests were made with `curl` at 2026-12-01T03:47:05Z, with the user agent
`Mozilla/5.0 (research; single fetch)`. They were sent **before** the terms had been read.

| URL | Result |
| --- | --- |
| `https://secondhandsongs.com/robots.txt` | 200 |
| `https://secondhandsongs.com/page/API` | 403, Cloudflare challenge (`cf-mitigated: challenge`); no page content |
| `https://secondhandsongs.com/page/TermsOfService` | 403, Cloudflare challenge; no page content |

No attempt was made to pass the challenge. After the archived terms showed that scripted
access is barred (E2), no further request went to the provider. A person should note that
these three requests were scripted. Downloaded copies stayed in a temporary directory outside
the repository and are not committed.

### Internet Archive captures

The remaining provider pages were read from `web.archive.org` raw captures (the `id_`
form), without following redirects. Each URL below is
`https://web.archive.org/web/<capture>id_/https://secondhandsongs.com/<path>`. The terms
capture was read first, at 03:48:22Z. The others were retrieved between 03:48:35Z and
03:50:18Z on 2026-12-01. The archive's CDX index was queried over the same minutes to find the
newest successful capture of each page; those queries started shortly before the first capture was read.

| Path | Capture date (timestamp) |
| --- | --- |
| [`page/TermsOfService`](https://web.archive.org/web/20261105085456/https://secondhandsongs.com/page/TermsOfService) | 2026-11-05 (`20261105085456`) |
| `page/TermsOfService`, for history | 2026-10-05 (`20261005103953`), 2025-12-28 (`20251228073019`), 2025-10-29 (`20251029114351`) |
| [`page/API`](https://web.archive.org/web/20261105093842/https://secondhandsongs.com/page/API) | 2026-11-05 (`20261105093842`) |
| [`page/API/Licence`](https://web.archive.org/web/20251030072201/https://secondhandsongs.com/page/API/Licence) | 2025-10-30 (`20251030072201`) |
| [`page/API/access`](https://web.archive.org/web/20251029130043/https://secondhandsongs.com/page/API/access) | 2025-10-29 (`20251029130043`) |
| [`page/API/100k`](https://web.archive.org/web/20251103190025/https://secondhandsongs.com/page/API/100k) | 2025-11-03 (`20251103190025`) |
| [`page/API/Functionality`](https://web.archive.org/web/20251102014915/https://secondhandsongs.com/page/API/Functionality) | 2025-11-02 (`20251102014915`) |
| [`page/API/Work`](https://web.archive.org/web/20250212224845/https://secondhandsongs.com/page/API/Work) | 2025-02-12 (`20250212224845`) |
| [`page/API/Performance`](https://web.archive.org/web/20250327204153/https://secondhandsongs.com/page/API/Performance) | 2025-03-27 (`20250327204153`) |
| [`page/API/Release`](https://web.archive.org/web/20241102013323/https://secondhandsongs.com/page/API/Release) | 2024-11-02 (`20241102013323`) |
| [`page/API/Artist`](https://web.archive.org/web/20250624164504/https://secondhandsongs.com/page/API/Artist) | 2025-06-24 (`20250624164504`) |
| [`page/API/Picture`](https://web.archive.org/web/20241208000538/https://secondhandsongs.com/page/API/Picture) | 2024-12-08 (`20241208000538`) |
| [`page/IPpolicy`](https://web.archive.org/web/20260727181059/https://secondhandsongs.com/page/IPpolicy) | 2026-07-27 (`20260727181059`) |
| [`page/PrivacyPolicy`](https://web.archive.org/web/20261105085540/https://secondhandsongs.com/page/PrivacyPolicy) | 2026-11-05 (`20261105085540`) |

The legal text of the terms is the same in the 2026-10-05 and 2026-11-05 captures; the
differences are section anchors, navigation, and advertising chrome. A capture shows the page
on its capture date only. It does not show the live page on the evidence date.

The CDX queries for `page/API/RateLimits`, `page/API/DataTypes`, `page/API/approved`,
`page/API/clients`, and `request-api-key` returned no capture. For `request-api-key`, some
attempts also failed with refused connections. Those five pages were not read.

### Other sources

At 2026-12-01T03:50:29Z: the provider's own
[`second-hand-songs/shs-100k`](https://github.com/second-hand-songs/shs-100k) repository on
GitHub (branch `2025`, revision `6fdc4bb1b88608e240500d9aafe356e6f0bf1b9a`), where only
`LICENSE.md`, `README.md`, repository metadata, and the file listing were read; and the
[CC BY-NC 4.0 legal code](https://creativecommons.org/licenses/by-nc/4.0/legalcode.en).

## Evidence

Section numbers refer to the Terms of Service in the 2026-11-05 capture unless another
source is named. Quotes are the provider's words.

### E1. The terms changed twice in 2026

The page lists updates dated 13/01/2026 (section 12, data access and licence) and 27/04/2026
(section 11, user conduct). The 2025-10-29 capture had no data-access section. The 2025-12-28
capture had an earlier section 12 that required written consent before any data retrieval,
with no private-use allowance. The current text adds that allowance and the scripted-access
and machine-learning clauses.

### E2. Website access and scraping

- Section 11 bars "Automated Collection" (scraping, mining, extraction, harvesting) and
  "Non-Human Access", meaning access through "scripts, bots, or automated tools rather than a
  human-operated web browser".
- Section 12.1 permits only casual human browsing of the website. It says "Data retrieval is
  not permitted" and defines retrieval as "any automated access, copying, downloading,
  querying, or storage of data from the Service, whether via browser, script, or other means."
- Section 3 says that using the site is agreement to the terms, including later revisions.

Website scraping is not an acquisition path.

`robots.txt` (read 2026-12-01) allows `User-agent: *` with the content signals
`search=yes,ai-train=no,use=reference`, and disallows a list of crawlers that includes
`ClaudeBot`, `anthropic-ai`, and `Claude-Web`. Its `Allow` line grants no data licence and
does not override the terms.

### E3. Supported access path: the API

Section 12.2.1: "Any Data Retrieval must be performed via the API."

The API pages describe a REST API returning JSON, still labelled beta on 2026-11-05. It offers
search for artists, performances, and works, and retrieval of single objects (artist,
performance, work, release, label) at the website's URLs or at `api.secondhandsongs.com`. The
documented functions include no bulk export, change feed, modified-since filter, or deletion
feed.

The access page (2025-10-29 capture, older than the current section 12) states keyless limits
of 20 requests per minute, 200 per hour, and 1,000 per day on a sliding window. A key, sent in
an `X-API-Key` header, is for higher throughput and returns more data, including external
recording links. It lists work ISWCs, performance ISRCs, and artist IPIs as not yet in the API.
Limits for keyed use are not stated.

Keyless calls being technically possible does not make them permitted. The current terms
decide who may retrieve data (E4).

### E4. Use tiers, approval, and cost

| Tier | Condition | Approval | Published cost |
| --- | --- | --- | --- |
| Private use (12.2.2) | A natural person, for non-commercial purposes "whether direct or indirect". Data stays private, is not shared or made public, is not used to support commercial activity, is not put into publicly available works, tools, or services, and is limited in volume to what the private purpose needs. All conditions must hold. | None stated | Free |
| Academic use (12.2.4) | Non-commercial research or teaching by people directly affiliated with an accredited degree-granting institution | A licence "may be granted" | A "small administrative fee", amount not published |
| Any other non-private use (12.2.3) | Everything outside private use | Written authorization **before** retrieval, requested through the "request an API key" form | See below |
| Commercial use (12.2.5) | Anything that is neither private use nor eligible academic use | Commercial licence | Case by case; no price published |

Section 12.2.6: a breach makes the user liable for twice the value that would have applied to
the volume and type of data retrieved, and the provider may claim more for greater proven
damage.

For GrooveMap: it is a public project that
[offers a commercial licence for four repositories](../adr/0003-agpl-commercial-licensing.md),
and its services are public tools. It is therefore outside private use whether or not anyone
pays, and it is not an accredited institution. By 12.2.5 that leaves a commercial licence.
Retrieval by a maintainer or an agent to evaluate SecondHandSongs for GrooveMap should be
treated the same way, because its purpose is to support that public project and its findings
would be published here. This is an inference from the wording; the provider has not confirmed
it. The paid Premium subscription (section 17) is for ad-free use of the site, and the section
grants no data rights.

### E5. A second published licence statement, and the conflict

The API licence page (2025-10-30 capture) says the data is licensed under CC BY-NC 4.0, "free
for any non-commercial use and must be attributed to \"SecondHandSongs.com\"." It also asserts
two rights in the data: copyright, because separating works from performances and relating
them is creative rather than factual, and the EU sui generis database right. The provider
therefore does not treat these relations as free facts.

CC BY-NC 4.0 and section 12 do not agree:

- CC BY-NC 4.0 section 2(a)(1) allows reproducing and sharing, including adapted material, for
  non-commercial purposes. Section 4 extends this to extracting and sharing all or a
  substantial part of a database. Terms section 12.2.2 forbids private-use data from being
  shared or put into public works or services.
- CC BY-NC 4.0 needs no prior approval. Terms section 12.2.3 requires it before retrieval.

The licence capture predates the 13/01/2026 rewrite of section 12, and the index showed no
newer capture. Whether the page is still published, which text prevails, and whether the CC
licence covers API responses are **unknown**. Do not rely on CC BY-NC 4.0 for API retrieval
without written confirmation. It would not permit commercial use in any case.

For reference, if material is held under CC BY-NC 4.0: sharing it requires the attribution in
section 3(a) (the designated credit, any supplied copyright and licence notices and warranty
disclaimer notice, a link to the material where practicable, the licence and its link, and an
indication of changes); a licensor may ask for attribution to be removed; downstream
recipients may not be given extra restrictions; and under section 6 the rights end
automatically on breach and return if it is cured within 30 days of discovery. Section 2(b)
does not license patent, trademark, publicity, or privacy rights.

### E6. The SHS-100K dataset is a separate, non-commercial path

The provider publishes SHS-100K (2025) on GitHub rather than through the API. It is described
as metadata for a sample of works and their performances: performance ID, work ID, performance
title, performing artist, and YouTube ID. The works were sampled from those with at least 20
versions that have a YouTube video.

Its `LICENSE.md` applies CC BY-NC 4.0 with attribution to SecondHandSongs.com and requires
notifying the provider about published research or findings based on the dataset. It says
commercial use is "strictly prohibited" and counts as commercial use, among other things, any
use by a commercial company, even for research that is never commercialized, and academic work
done with or for a commercial entity. A separate licence is offered on request.

The dataset gives no commercial path for GrooveMap. It is also a popularity-filtered sample
with no releases, credits, or adaptation relations among the described fields, so it cannot
show general coverage. Whether a non-commercial evaluation for GrooveMap is allowed is
**unknown**. Whether the machine-learning clause in E7 reaches data obtained from GitHub is
also **unknown**. No data file was downloaded.

### E7. Machine learning and recommendation engines

Section 11 bars using "any data, metadata, or content from the service" to train, develop, or
improve large language models, machine learning algorithms, or recommendation engines.

GrooveMap serves recommendations and stores
[catalog embeddings](../adr/0013-pgvector-catalog-embeddings.md). As written, SecondHandSongs
data must not reach a similarity feature, a ranking policy or its evaluation, embedding
training, or any other model. Section 12 states no exception for an authorized or commercial
licensee. An agreement would have to grant one expressly, or GrooveMap would have to keep the
data out of those paths and show that it does.

Section 11's bar on non-human access also has no written exception for API clients, although
section 12.2.1 requires retrieval through the API. An agreement should state that authorized
API clients are allowed.

### E8. Content categories and their rights

| Category | What the documentation shows | Rights position |
| --- | --- | --- |
| Work metadata | Type, title, language, credits, original credits, original performance, `basedOn`, `derivedWorks`, versions | Sections 12.1 and 12.2 apply; rights asserted in E5 |
| Performance and recording metadata | `performance`, or `recording` when recorded: title, performer, original flag, performance or recording date, releases, works (several for a medley), originals per work, covers, sample links, YouTube links | Same |
| Release metadata | Type, title, date, label, catalogue number, EAN, release art, tributes, tracks, Discogs link | Same |
| Artist metadata | Names, aliases, relations, members, birth and death dates, home country, comments, picture | Same. Birth dates and comments about people can be personal data; obligations are not analysed here |
| Images | `picture` objects on artists and releases; the picture type page lists only `entityType` | No image licence was found in the pages read. Whether "SHS data" includes images is **unknown**, and third parties may own them. Exclude all images |
| External media links | YouTube, and with a key also Spotify, Apple Music, and Internet Archive | The linked services' own terms apply. A link grants no rights in the media |
| User information | The privacy policy covers account, profile, contact, and API-licence applicant data, and says the provider does not give or sell personal data to third parties | Not catalog data. Do not acquire it |
| Community contributions | Users generate the database (IP policy). The privacy policy says submitted song data and metadata become the provider's property | The provider presents itself as the party to license from. Third-party rights remain possible; the IP policy has a notice route for infringement claims |
| Derived data | Matches, identifiers, relations, aggregates, or embeddings computed from SHS data | No derived-data clause in the terms. Private-use conditions bar publication, CC adapted material is non-commercial only, and E7 bars model and recommendation use. Otherwise **unknown** |
| Musical works, recordings, and audio | The database describes songs | A data licence gives no right to any composition, lyric, recording, or video |

The works, performances, releases split matters for any later design. A SecondHandSongs work
is the composed item. A performance, which may or may not be recorded, realizes one or more
works. A release carries performances and is the nearest match for the Discogs and MusicBrainz
release catalogs. [ADR 0009](../adr/0009-native-identity-and-provider-aliases.md) leaves works
and recordings undecided as native kinds, and its closed provider vocabulary has no
SecondHandSongs value. A SHS performance must not be aliased to a release, and a work must not
be aliased to a master.

### E9. Duties and boundaries

| Topic | Published position (pages read) | Needed in any agreement |
| --- | --- | --- |
| Retrieval | API only; prior written authorization for non-private use | Authorized client and purpose, permitted endpoints and fields, rate and daily quota, initial load volume, an express exception to the scripted-access bar |
| Local storage and caching | Retrieval includes storage. Private use must stay private and limited in volume. No retention period or cache lifetime stated | Right to store and index durably, retention period, permitted environments including backups |
| Public display and redistribution | Not allowed under private use. No grant for authorized users is published. CC BY-NC 4.0 conflicts (E5) | Display in GrooveMap surfaces, redistribution through its API and MCP tools, whether recipients may reuse, and behaviour under AGPL self-hosted deployments |
| Commercial use | Needs a commercial licence | Hosted, paid, and commercially licensed GrooveMap use, and downstream commercial licensees |
| Attribution | The terms sections on data access state none. CC statements require credit to "SecondHandSongs.com" | Exact text, link rules, placement, per-record provenance, and API pass-through |
| Updates | No refresh or freshness duty published; no change feed documented | Refresh interval, change detection, and quota for re-reads |
| Deletion and correction | No licensee deletion duty published, for upstream removals or at the end of access. Account termination may happen without notice (section 8). CC termination is in E5 | Upstream removal and rights-notice handling with deadlines, purge at termination, treatment of derived data and backups |
| Derived data and AI | E7 and E8 | Whether matching, relations, and aggregates may be kept and published; any model or recommendation use named expressly |
| Approval | Written authorization through the key-request form. The operator decides whether to apply | Written grant naming the legal entity, scope, and term |
| Cost | No commercial price; academic fee amount not published; double-value compensation for breach | Fee basis, billing period, volume tiers, how "value" is measured for 12.2.6 |
| Continuity | The service may change or stop without notice (section 4); the API is beta; data is provided as is (section 13) | Notice period, API stability, exit rights |
| Terms changes | The provider may revise at any time, and use is acceptance (section 3) | Agreement text that a later site revision cannot override |

A missing duty in the second column is not a permission. The absence of a published retention,
update, or deletion rule means the point is unknown until an agreement settles it.

### Unknowns that need a person

Nothing here was answered by guessing. Items 1 to 3 need a person using a normal browser, with
the understanding that section 3 treats use of the site as acceptance of the terms. Items 4
onward need an operator decision or an answer from the provider, and **this spike authorizes
no contact**.

1. Do the live terms still match the 2026-11-05 capture?
2. Is the CC BY-NC 4.0 statement still on `page/API/Licence`, and do the live access limits
   still match the 2025-10-29 capture?
3. What do `page/API/RateLimits`, `page/API/DataTypes`, `page/API/approved`,
   `page/API/clients`, and the key-request form say? Does the form require accepting further
   terms or stating a fee? Reading it must not include submitting it.
4. Should GrooveMap ask the provider for a licence at all, and in whose legal name?
5. Which text governs when the CC statement and section 12 differ?
6. Would the provider authorize a bounded, non-commercial evaluation sample for
   `gm-design-kbki`, and may its aggregate results be published here?
7. Would it grant public redistribution, commercial and downstream use, and any exception to
   the recommendation and machine-learning bar, and at what price?
8. What are the keyed rate limits, and is there a bulk or incremental delivery path?
9. What rights, if any, does it grant in images?
10. Does the operator want legal review, including database rights, before relying on any of
    this or on an independent source for the same relations?

## Verdict

**NO-GO.** GrooveMap has no permitted way to acquire, store, display, redistribute, or
commercially use SecondHandSongs data today.

- GrooveMap is outside private use, so written authorization must come before retrieval, and a
  commercial licence is the applicable tier. Neither exists, and neither has been requested.
- The website is closed to scripted collection, and the API requirement does not remove the
  approval requirement.
- The CC BY-NC 4.0 statements, including SHS-100K, give no commercial path, and the one for
  API data conflicts with the newer terms.
- The terms bar recommendation-engine and machine-learning use.
- Redistribution, retention, update, deletion, derived-data, and price terms are unpublished
  or unknown.

This is a rights blocker, not a finding about the data's quality or value. It can change only
through a written agreement that settles the third column of E9.

## Recommendation

1. Add no SecondHandSongs ingestion, API client, schema value, provider alias, fixture copied
   from the provider, or dataset file to any GrooveMap repository.
2. Do not scrape, call the API with or without a key, or download SHS-100K for GrooveMap work.
   Agents and scripts should send no requests to the site.
3. For `gm-design-kbki`: no permitted sample is available. Record coverage and identity fit as
   **not measured** because access is blocked. Do not substitute a scraped, keyless, or
   SHS-100K sample, and do not report the blocker as evidence about coverage.
4. For `gm-design-q9y0`: treat rights as an unmet prerequisite. Reopen only on written terms
   that cover E9.
5. If the operator separately decides to approach the provider, ask for a commercial licence
   and evaluation permission together, using E9 as the proposed scope and unknowns 5 to 9 as
   the questions. No price should be assumed.
6. If an agreement follows, keep SecondHandSongs data source-tagged and separable from CC0
   catalog data, keep it out of recommendation and model inputs unless expressly granted,
   exclude images and user information unless expressly granted, and settle work and recording
   identity before ingestion. Ownership of acquisition should follow
   [ADR 0005](../adr/0005-source-owned-catalog-ingestion.md).
