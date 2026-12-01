# Spike: Last.fm acquisition and reuse boundaries

- Bead: gm-design-0lwb
- Retrieved: 2026-12-01 UTC (2026-11-30 in the Americas). Every source below was read on that date.
- This is a reading of published terms for a product decision. It is not legal advice.

## Question

What may GrooveMap acquire from Last.fm, by what route, and what may it store, derive,
display and redistribute? Which of those need a written agreement that GrooveMap does not
have?

## Method

- Read Last.fm's [API Terms of Service](https://www.last.fm/api/tos) (the API terms), which
  incorporate the [Terms of Use](https://www.last.fm/legal/terms) (the site terms) and the
  [Privacy Policy](https://www.last.fm/legal/privacy) by reference (API clause 2.1).
- Read the public API documentation: the [introduction](https://www.last.fm/api/intro),
  [REST requests](https://www.last.fm/api/rest),
  [authentication](https://www.last.fm/api/authentication),
  [scrobbling](https://www.last.fm/api/scrobbling), and the method pages
  [artist.getSimilar](https://www.last.fm/api/show/artist.getSimilar),
  [artist.getTopTags](https://www.last.fm/api/show/artist.getTopTags),
  [artist.getInfo](https://www.last.fm/api/show/artist.getInfo),
  [album.getInfo](https://www.last.fm/api/show/album.getInfo),
  [tag.getInfo](https://www.last.fm/api/show/tag.getInfo),
  [track.getSimilar](https://www.last.fm/api/show/track.getSimilar),
  [user.getRecentTracks](https://www.last.fm/api/show/user.getRecentTracks),
  [library.getArtists](https://www.last.fm/api/show/library.getArtists) and
  [chart.getTopArtists](https://www.last.fm/api/show/chart.getTopArtists).
- Read [robots.txt](https://www.last.fm/robots.txt), the
  [legal index](https://www.last.fm/legal), and the Million Song Dataset's
  [Last.fm dataset page](http://millionsongdataset.com/lastfm/), a third-party page about a
  Last.fm-derived dataset.
- Fetched each page as a single unauthenticated request. One public artist wiki page was also
  opened (`https://www.last.fm/music/Cher/+wiki`) to look for a text licence notice; a search
  of the returned HTML for licence, Creative Commons and share-alike wording found none. No account or API key was created, no API method was
  called, no terms were accepted through any sign-up or form, nobody was contacted, and no
  catalog data was collected or kept in the repository. The page
  `https://www.last.fm/api/account/create` redirects to a login, so what it shows was not read.
- The API terms page shows no version number or last-updated date. The text read had SHA-256
  `3629729e7c3c533bc7f1013f1cf3bd9f70890b06426ec115abfca1850ff334ee` after a local
  HTML-to-text conversion. That hash identifies this reading only; the conversion includes page
  navigation, so it is not a stable change detector. The site terms say "Updated on: Monday 14
  September 2026". The Privacy Policy says "Updated on: Tuesday 26 May 2026".

Clause numbers below are from the API terms unless "site terms" is stated. Quotations are
verbatim.

## Evidence

### Access and supported acquisition paths

| Path | What the sources say | Status for GrooveMap |
| --- | --- | --- |
| Documented web API at `http://ws.audioscrobbler.com/2.0/` | The only route the API terms permit: "You agree to only use Last.fm's web services as documented ... You must not gather any other data from Last.fm in any other way" (2.6). Needs an API key, and "You must be a registered User" (2.2). The read methods checked here say they need no user authentication; write methods need an authenticated user session. | Available only under the noncommercial API terms. |
| Website scraping or crawling | Barred for an API licensee by 2.6. The site terms prohibit copying, downloading, redistributing or making derivative works of site Content except as they expressly grant (section 3). Their acceptable-use list bars "any automated use of the system, such as scripts", automated collection of user information, and "any commercial purpose or activity without the prior written consent of Last.fm" (section 6). `robots.txt` also disallows, among other paths, `/tag/*`, `/music/*/+tags*`, `/music/*/+images*`, `/music/*/+listeners*` and `/search*` for all agents. A path that `robots.txt` leaves open grants no reuse right. | **Not a path.** |
| Bulk dump or bulk licence from Last.fm | None of the pages read offers a dump, feed or bulk product. A larger allowance requires "prior written consent" (4.3.4) through `partners@last.fm`. | Only by negotiated agreement. Availability unknown. |
| Million Song Dataset "Last.fm dataset" | Track-level tags and similarity, built with a special unlimited API key that Last.fm granted. The page states its licence as "Research only, strictly non-commercial." Its sample record is timestamped 2011. | **Not usable** for a product that may be commercial. It is also stale and covers only matched tracks. |
| Other third-party copies or resellers of Last.fm data | The API terms forbid a licensee to sublicense Last.fm Data (4.3.3). | Do not use as a source of rights. |

`http://www.audioscrobbler.net/data/webservices/`, the other documentation address named in
2.6, redirects to `https://www.last.fm/api`.

### What the terms cover, by data class

"Last.fm Data" is "any data, images, text, content or other information or materials made
available to You by Last.fm through the API" (section 1). The classes still differ:

| Class | Examples | Boundary |
| --- | --- | --- |
| Catalog metadata | Artist, album and track names, MusicBrainz ids, Last.fm URLs | Last.fm Data. All copyright and database rights "remain vested in Last.fm" (4.5). An MBID in a response does not make the response CC0. GrooveMap's CC0 sources stay the source for catalog identity. |
| Community and derived signals | Top tags, similar artists and tracks with `match` scores, listener and play counts, charts | Last.fm Data, within the same noncommercial licence and 100 MB cap. No separate or more permissive licence for these was found. |
| Biographies and wiki text | `artist.getInfo` and `album.getInfo` text | Last.fm Data returned by the API. No separate text licence was found in the pages read, including the one artist wiki page opened. Treat as no additional rights; the licence of user-contributed text is **unknown**. |
| Images and audio | Image URLs in API sample responses, artwork, audio, video | **Excluded.** "You will not use any audio, audiovisual, images and/or artwork, whether or not accessible through the API, and all such content is expressly excluded from this Agreement" (5.1.8). The API terms also grant no streaming right. |
| User information | Profiles, recent tracks, libraries, loved tracks, friends | Last.fm Data that is also personal data. Some read methods need no user authentication, which is not consent. See the user-data duties below. |
| Service use | API calls, key, scrobbling writes, Last.fm marks | Governed by the API terms, site terms and Privacy Policy. Marks need prior written approval in each case (7.1). |

### Commercial use

- "You are permitted to use the Last.fm Data solely for non-commercial purposes and for no
  other purpose" (3.1).
- Commercial use needs a commercial use agreement first. Use without one "constitutes a
  material breach", with immediate termination and a possible damages claim (3.2). Commercial
  Use Terms, if granted, become part of the agreement (2.1). They are not published in the
  pages read.
- The page asks anyone "planning to use our API for commercial or research/academic
  purposes" to write to `partners@last.fm` "prior to use".
- "If you are unsure whether your use of the Last.fm Data constitutes non-commercial or
  commercial use, you should contact us" (3.1). The terms read do not define "commercial".
- [ADR 0003](../adr/0003-agpl-commercial-licensing.md) offers GrooveMap under a commercial
  license beside AGPL. Whether any GrooveMap use of Last.fm Data is noncommercial is
  therefore not something this spike can assume. A free hosted deployment alone does not
  settle it.

### Storage and caching

- The licence is "temporary and restricted to a small portion of Last.fm Data available via
  the API, not to exceed the Reasonable Usage Cap in total at any time" (4.3.4). The cap "is
  a maximum of 100 MB, as may be updated by Last.fm from time to time". "Any use, storage,
  publication, distribution, communication, making available or otherwise" beyond it is
  strictly prohibited without prior written consent.
- The cap is a total, not a per-day or per-copy allowance in the wording. How it counts
  derived data, indexes, replicas, backups, raw against normalized bytes, or data held by
  several self-hosted installations is **unknown**.
- "You will implement suitable caching in accordance with the HTTP headers sent with web
  service responses" (4.3.4). The actual response headers are **unknown**, because no API
  call was made.
- Storage and processing must follow the data law of the licensee's country. A licensee
  outside the European Economic Area may use the data in that country only if Users
  "expressly given their permission for You to do so when they registered as a User" (2.3).
  How a licensee could verify that permission is **unknown**. Sending data to another country
  needs whatever consent or authorization its law requires (2.5).

Persisting similarity or tag signals for a catalog is the opposite of a "small portion". The
catalog's size in Last.fm bytes was not measured, because that would need API calls. No
catalog-scale design should be assumed to fit under 100 MB.

### Derived data

- The licence lets a licensee edit, modify, adapt or translate Last.fm Data into a
  "Derivative Work" (4.1), but only noncommercially, within the cap and subject to
  attribution.
- No clause read says that recommendations, embeddings, rankings, graph edges or model
  weights built from Last.fm Data fall outside Last.fm Data, the cap, or the deletion duty.
  Whether they do is **unknown**. Treat them as covered.
- No clause read mentions AI or machine learning. Silence grants nothing beyond the licence
  above.
- Privacy standards at least as strict as Last.fm's policy apply to "any Last.fm Data or any
  product thereof" (2.8).

### Display, publication and redistribution

- The licence does permit publishing and distributing Last.fm Data and derivative or
  collective works to the public (4.1). This is not a general redistribution right: it stays
  noncommercial (3.1), capped (4.3.4) and conditional (4.2).
- No sublicensing (4.3.3, and the summary: "You must not sub-license the Last.fm Data to
  others").
- No additional or restrictive terms may be placed on the data or on derivative or
  collective works containing it, and no digital rights management may restrict the licence
  (4.3.1, 4.3.2). How this fits an authenticated API, API terms of use, AGPL or commercial
  licensing is **unknown**. A public GrooveMap API, export or bundled dataset that passes
  Last.fm Data to others to reuse should be treated as not permitted.
- Public access is gated: "You agree to only give public access to pages using Last.fm's web
  services that have been previously approved by Last.fm in writing" (2.7).
- No derogatory treatment, including "distortion or mutilation" (4.3.4). Whether filtering,
  re-weighting or blending tags and scores could count is **unknown**.
- No use to identify or contact a User (5.1.6), and none connected with unauthorized
  exploitation of content (4.7, 5.1.8).

### Attribution

- Credit Last.fm and link to it whenever the data is used (summary; 4.2.2).
- Refer to the Last.fm licence, as suits the medium, on all published copies, derivative works
  and collective works (4.2.1). Keep any licence notices Last.fm specifies, as far as
  reasonably practicable (4.2.4).
- Use a "powered by AudioScrobbler" button linking to Last.fm. Link artist, album and track
  pages to the matching Last.fm catalog page, and user profile information to that user's
  page. Last.fm approves all button and link placements and may substitute its own choice
  (2.7).
- Comply with the Brand Guidelines (summary; 7.1). The terms point to
  `http://www.last.fm/resources` for buttons and guidelines. On the retrieval date
  `https://www.last.fm/resources` returned HTTP 404, so the current button artwork and
  guidelines are **unknown**.
- No publicity about the use without prior written consent (8.2). Last.fm may publicize the
  licensee's use itself (8.1).

### Deletion, update and change duties

| Trigger | Duty |
| --- | --- |
| Any termination | "immediately discontinue Your use of the Last.fm API and as soon as reasonably possible delete all Last.fm Data in Your possession or control" (9.3). Last.fm may terminate at any time, "with or without cause" and without liability (9.2). The licensee ends it by email to `partners@last.fm` (9.2). |
| Site account or access terminated, or on demand | "destroy all materials obtained from the Properties and all related documentation" (site terms section 18). The site terms' "Properties" include the API (their preamble). |
| Response caching | Follow the HTTP cache headers (4.3.4). |
| Personal-data restrictions | Comply with restrictions Last.fm notifies; "any changes to Last.fm's Privacy Policy shall automatically constitute notice" (4.2.3). Licence and privacy standards track later policy changes (2.8). |
| Data withdrawn | Last.fm may stop making data available through the API (4.6). Whether previously cached copies of withdrawn or corrected data must then be removed, other than through cache expiry, is **unknown**. |
| Terms changes | The preamble says updated terms come with written notice, and continued use of the data is acceptance. Clause 10.1 allows amendment at any time by email, and by posting updated site terms and Privacy Policy. The site terms may change without notice (their section 1). |

No fixed refresh interval, maximum data age or deletion deadline in days was found. No
duty or feed for propagating one User's deletion to a licensee was found. Any user-data
design would also have to meet applicable law and
[ADR 0010](../adr/0010-first-party-events-consent-and-deletion.md)'s deletion closure.
Several clauses survive termination, including 2.3 to 2.6, 4.2.2, 5 to 8 and 10 (9.3).

### Rate limits

- No numeric limit is published in the pages read. Last.fm sets and enforces limits "in our
  sole discretion", including on request counts or users served, and they must not be
  circumvented. Going beyond them needs express consent, which may be refused or carry extra
  terms or charges (4.4).
- The introduction asks for an identifiable `User-Agent`, advises against calling the API on
  page load, and warns that an application "continuously making several calls per second" may
  be suspended. "Several" is not a published quota.
- Method pages list error 29, "Rate limit exceeded - Your IP has made too many requests in a
  short period", and error 26 for a suspended key.
- Using several keys or addresses to raise throughput would be circumvention.

### Cost, approvals and other obligations

| Item | Requirement |
| --- | --- |
| Default fee | None. Last.fm "reserves the right to share in revenue generated from your use of Last.fm Data in future on terms to be negotiated in good faith". |
| Commercial agreement | Required before commercial use (3.2). Price, revenue share, minimums and lead time are **unknown**. |
| Research or academic use | Contact before use (page notice). |
| More than 100 MB | Prior written consent (4.3.4). Price and obtainable size are **unknown**. |
| Higher rate or user limits | Express consent; extra terms or charges possible (4.4). |
| Public pages | Prior written approval (2.7). |
| Buttons, links, marks | Placement approval (2.7); prior written approval for each use of marks (7.1). |
| Publicity | Prior written consent (8.2). |
| Liability | Broad indemnity from the licensee (5.3); data provided as is, with liability excluded as far as law allows (section 6). Warranties include third-party rights clearance (5.1.3, 5.1.4). |
| Monitoring and law | Last.fm may track use technically (2.9). English law and courts (10.7). |

### User information

User data is the most constrained class. In addition to the rules above, a licensee must
comply with data-protection law (2.4, 5.1.2), match at least the Privacy Policy's standards
(2.8) and not identify or contact Users (5.1.6). The Privacy Policy describes Last.fm's own
processing; it was not read as granting an API licensee any consent or lawful basis. This
spike establishes no right to collect, import or aggregate Last.fm user histories, whether
or not a method asks for authentication. An owner-initiated import of that owner's own
history would still be API use under these terms and needs its own privacy and consent
decision.

### Unknowns

1. Whether any intended GrooveMap deployment, hosted or self-hosted, counts as
   noncommercial.
2. Whether a larger-than-100 MB, persistent, catalog-wide licence is available at all, and
   on what fee, revenue share, term and renewal.
3. How the cap counts derived data, indexes, replicas, backups and multiple installations.
4. Whether derived recommendations, edges, embeddings or model weights survive termination,
   and whether machine-learning use is allowed.
5. Who accepts terms and holds the key when third parties self-host GrooveMap. The API terms
   forbid sublicensing; whether a shipped connector with operator-supplied keys is acceptable
   to Last.fm is not stated.
6. Actual cache headers, numeric rate limits and response sizes.
7. Handling of withdrawn, corrected or user-deleted data in existing caches.
8. The licence of biography and wiki text, and rights from third-party contributors.
9. Current Brand Guidelines and attribution buttons (referenced location returned 404).
10. How clause 2.3's permission condition applies to a licensee outside the European
    Economic Area, and which country's rules govern each deployment.
11. The text shown, and anything further accepted, when an API account is created.

## Verdict

**NO-GO (defer).** The rights GrooveMap would need are not established.

| Use | Verdict | Reason |
| --- | --- | --- |
| Catalog-wide ingestion, mirroring or persistent storage of tags, similarity or counts | NO-GO | Licence limited to a small portion, 100 MB total, without prior written consent (4.3.4). |
| Any commercial use, including in a commercially licensed product | NO-GO | Needs a commercial use agreement GrooveMap does not have (3.1, 3.2). |
| Derived recommendations served to users | NO-GO | Status of derived data and the noncommercial boundary are unestablished; public pages need written approval (2.7). |
| Redistribution through GrooveMap's API, MCP tools, exports or shipped data | NO-GO | No sublicensing and no added restrictions (4.3.1, 4.3.3). |
| Images, artwork or audio | NO-GO | Expressly excluded (5.1.8). A catalog-data agreement would not cover them unless it said so. |
| Scraping the website or using the research-only dataset | NO-GO | Barred or outside its stated licence. |
| Last.fm user histories or profiles | NO-GO | No established consent, privacy basis or product permission. |

This verdict does not say the API is unusable by anyone. A small, noncommercial,
approval-compliant use is what the published terms describe. No current GrooveMap use has
been shown to fit that description, so none is cleared here.

## Recommendation

Defer Last.fm. Add no connector, API key, client, schema, ingestion job, cache or fixture
containing Last.fm data. Do not scrape or mirror as a substitute. Keep existing sources
under their own terms; see
[provider licensing](../research/provider-licensing.md).

Revisit only if a maintainer wants Last.fm signals enough to open a conversation with
Last.fm. Contacting them is a maintainer decision. This spike sent nothing.

### Proposed agreement, not sent

If authorized, ask `partners@last.fm` for written terms that state:

1. **Parties and deployments:** the licensed entity; hosted, commercial-license and
   self-hosted AGPL deployments; contractors and processors; who needs a key and who accepts
   terms; and an express resolution of 4.3.1 to 4.3.3 for each.
2. **Purpose:** commercial use for discovery and recommendations, with "commercial" scope,
   territories, term and renewal; research or evaluation use stated separately.
3. **Acquisition:** permitted methods or a bulk export, request and concurrency limits,
   service expectations, and notice before methods or data are withdrawn.
4. **Data classes:** artist, album and track tags with weights; similarity with scores; any
   counts. Exclude user data unless separately negotiated. State text and image rights
   individually, with third-party clearance, or exclude them.
5. **Storage:** replacement of the 100 MB cap with a defined catalog-scale allowance that
   covers raw and normalized data, indexes, replicas and backups, with refresh and retention
   periods.
6. **Derived data:** ownership and permitted use of recommendations, graph edges, rankings,
   embeddings, models and aggregates; whether blending and filtering is allowed; and which of
   these survive termination.
7. **Redistribution:** exactly what GrooveMap's UI, API, MCP tools and exports may return,
   what downstream recipients may do with it, and the interaction with AGPL and commercial
   licensing. Name anything prohibited.
8. **Attribution:** required credit, links, button, licence notice and brand assets, per
   surface, with advance approval of those surfaces under 2.7 and 7.1.
9. **Deletion and change:** correction and takedown propagation with deadlines, user-deletion
   handling, backup expiry, a wind-down period, proof of deletion, and no material change by
   posting or continued use alone.
10. **Cost and risk:** fees, revenue share, minimums, rate upgrades, audit, publicity,
    liability, indemnity, warranties of provenance and governing law.

A GO needs the signed terms, a maintainer's acceptance of them, and a fresh bounded
engineering decision on identity matching, provenance separation, a deletable store for
Last.fm-derived data and attribution. An API key, a reply that does not grant the rights
above, or silence does not meet that bar.

### Open maintainer questions

- Is Last.fm worth pursuing at all, and may anyone contact `partners@last.fm`?
- If so, which legal entity would sign, and which deployments and commercial plans should
  the request describe?
- Should the request include owner-initiated history import, or exclude all user data?
- Who obtains legal review of the commercial boundary, clause 2.3 and the licensing
  interaction?
