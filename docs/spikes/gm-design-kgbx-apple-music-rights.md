# Spike: Apple Music acquisition and reuse boundaries

Status: **NO-GO** for acquiring, storing or redistributing Apple Music data as GrooveMap
catalog enrichment under the public terms reviewed. One part of the evidence collection
needs an operator decision: see [Retrieval disclosure](#retrieval-disclosure).  
Evidence date: 2026-12-01 UTC (2026-11-30 local)  
Spike: `gm-design-kgbx` (epic `gm-design-7hhd`)  
Related: [provider licensing survey](../research/provider-licensing.md),
[ADR 0005](../adr/0005-source-owned-catalog-ingestion.md),
[ADR 0009](../adr/0009-native-identity-and-provider-aliases.md)

This is an engineering reading of public terms, not legal advice. No product code changed.

## Question

May GrooveMap use Apple Music for targeted catalog enrichment (streaming links, ISRC
matching, storefront availability and service metadata)? Which access path would that use,
and what may GrooveMap store and redistribute? What accounts, tokens, approvals, duties and
costs would apply?

## Method

- Read Apple's own pages: the Developer Program License Agreement (DPLA), the Apple Music
  API, Songs and Apple Music Feed documentation, the App Store Review Guidelines, the Apple
  Music Identity Guidelines, the Apple Media Services terms, the Enterprise Partner Feed
  (EPF) page, the membership, enrollment and fee-waiver pages, the MusicKit overview, and
  the Apple Website Terms of Use.
- Compared each intended use (acquire, store, derive, display, redistribute, charge) with
  the clause that governs it. A use with no express permission is recorded as not
  permitted where the DPLA limits use to what it expressly permits (section 2.6), and as
  unknown otherwise.
- Created no account, accepted no agreement, bought nothing, generated or used no token or
  key, called no Apple Music or feed API, and touched no personal library. No Apple catalog
  record was sampled.
- **Not reviewed:** any page behind a sign-in, any negotiated or partner agreement, and the
  documentation pages listed under [Unknowns](#unknowns-and-open-operator-questions).

### Retrieval disclosure

The pages in [Sources](#sources) were downloaded with `curl`: one request for each of 15
URLs (14 pages and `robots.txt`), at about 03:41 UTC on 2026-12-01, without a sign-in.
`developer.apple.com/robots.txt` did not disallow the paths requested there. Other hosts'
`robots.txt` files were not checked.

The Apple Website Terms of Use were in that same batch, so they were **read after** the
pages had been downloaded. Their "Your Use of the Site" section bars any "robot",
"spider" or "other automatic device" used to "access, acquire, copy or monitor" the site.
They define the site as `www.apple.com` and Apple's associated linked sites, and the
two `developer.apple.com` pages checked (the MusicKit page and the DPLA) link to those
terms. The
download may therefore have been outside them. No further Apple request was made after
reading the clause. The downloaded copies are not committed; this record paraphrases and
quotes only short phrases.

**Operator decision:** accept this evidence as it stands, or have a person re-read the
cited clauses in a browser before relying on it. Whether the quoted phrases may stay in a
public repository belongs to the same decision, because the website terms also limit
republication. A follow-up that needs more Apple pages should have a person read them.

## Evidence

All items below were retrieved on 2026-12-01 UTC. "DPLA" is the Apple Developer Program
License Agreement, revision `LYL262`, dated October 29, 2026.

### 1. Acquisition paths

| Path | What Apple says it is for | Fit for catalog enrichment |
| --- | --- | --- |
| Apple Music API (part of MusicKit) | Catalog and personal-library information. Its overview points to the feed for bulk catalog access, and the feed overview calls the API best for online use. DPLA 3.3.6(D) bars calling it, or gaining information through it, for purposes unrelated to facilitating access to the developer's end users' Apple Music subscriptions. | **Not permitted.** Building or enriching GrooveMap's catalog does not facilitate a user's subscription. A targeted, low-volume lookup is the same purpose at a smaller size. |
| Apple Music Feed | Bulk catalog exports (albums, songs, artists, popularity charts) in Parquet, "fully refreshes every 24 hours". The overview limits the feed and all data from it to publicly promoting Apple Music content in the developer's app. It names as prohibited: powering or enhancing internal systems and tools, sharing data with third parties, and analysing music or artist information for any other reason. | **Not permitted.** Enrichment, identity matching and a public data API each fall in a named prohibition. |
| Enterprise Partner Feed | The page's current notice says Apple Music and iTunes Music data are not available from EPF, and sends app developers to Apple Music Feed. | **Not available** for this data. Older EPF text and its license lower on the page are not a route. |
| Music Atlas | The same notice sends record labels and music content providers with non-promotional uses to Music Atlas. | **Unknown.** Its eligibility and terms were not reviewed, and the notice does not name a catalog service such as GrooveMap as an audience. |
| Website or web-player scraping | Barred by the website terms. The Media Services terms also bar scraping, copying, measuring, analysing or monitoring any part of the services or content. | **Not permitted.** |

The feed overview also gives a "discovery engine for Apple Music" as an example use. Read
with the restriction above it, that example is about promoting Apple Music. It does not
open an independent catalog use.

The MusicKit marketing page says the feed lets a developer "fully incorporate aspects of
the catalog" into a website or app. That sentence states no license. This record follows
the narrower restriction in the feed documentation and DPLA 3.3.6(F).

### 2. Rights by data category

| Category | Terms found | What GrooveMap may do |
| --- | --- | --- |
| Catalog metadata via the API (titles, credits, identifiers, availability) | DPLA 3.3.6(D) purpose limit and Documentation-only use. The Documentation limit example says album art and music text from the API may not be used apart from playback or playlist management. App Review Guideline 4.5.2(ii) says the same for cover art and other metadata, and requires rights-holder authorization for marketing use. No open licence was found. | No catalog ingestion, no standalone display, no republication. |
| Catalog metadata via the feed | Promotion-only restriction in the feed overview (section 1 above). DPLA 3.3.6(F) requires all feed API use to follow the DPLA, the Identity Guidelines and the Documentation. | No enrichment, analysis or third-party sharing. |
| Artwork via the API | MusicKit Content may be rendered only through MusicKit, may not be downloaded, uploaded or modified, and artwork may not be used apart from playback or playlist management (DPLA 3.3.6(D)). | Do not store, rehost, transform or serve through GrooveMap. |
| Previews and art via the feed ("Apple Music Feed Content") | DPLA 3.3.6(F): only on screens promoting that content; next to an Apple Music badge linking to Apple Music or iTunes; song and video previews carry "provided courtesy of Apple Music", are streamed only (not downloaded, saved, cached or synced with video); no independent entertainment value; no promotion of other goods. App Review Guideline 5.2.5 also requires a link wherever iTunes or Apple Music previews are provided. | Possible only inside a qualifying promotional surface. Never catalog data to redistribute, and never audio to analyse. |
| Full songs | If an app offers playback, full songs must be enabled, started by the user, with standard controls (DPLA 3.3.6(D); Guideline 4.5.2(i)). MusicKit is not a substitute for rights-holder licences (4.5.2(ii)). | Out of scope. |
| User information (playlists, favourites, library, history) | User metadata only for a clearly disclosed function directly relevant to the app, as Apple determines (DPLA 3.3.6(D)). Guideline 4.5.2(iii): disclose access; no third-party sharing except to support or improve the app; no identifying users or devices; no ad targeting. | Out of scope for this spike. Nothing ingested. It is not catalog evidence (see ADR 0019's boundary between catalog and owner evidence). |
| Derived data (matches, availability history, counts, embeddings) | The feed overview bars analysis outside promotion and powering internal tools. The API purpose limit covers information gained through the API. The Media Services terms bar analysis of content and services, and using them or their outputs to train or improve an AI model "or other software". | Do not derive or retain match tables, availability series, coverage statistics, models or embeddings from Apple responses. |
| Service access (tokens, APIs, quotas) | DPLA 2.6: no redistributing or sublicensing Services, and no use not expressly permitted. DPLA 2.8: use only for eligible products and as Apple permits in writing. | No proxy, pass-through endpoint or resale. |
| Apple names, badges and icons | Use only Apple-supplied artwork, unaltered (Identity Guidelines). | Marks are licensed separately from any data. |

The Media Services terms (last updated September 14, 2026) govern people using Apple's
consumer services and limit that use to personal, noncommercial purposes. They are listed
here because they close the "read it through a subscription or the web player" route. They
are not the developer grant.

### 3. Storage, deletion and update duties

- **Storage.** No clause reviewed expressly permits storing MusicKit API catalog metadata,
  and no retention period or cache lifetime was found for it. A text search of the DPLA
  for "cach" found no MusicKit caching permission. The one music clause it found forbids
  caching feed previews. With DPLA 2.6, persistent storage in GrooveMap's catalog is
  treated as not permitted. Whether Apple's other Documentation allows a short operational
  cache is **unknown**.
- **Update.** The feed fully refreshes every 24 hours. No freshness duty or maximum age
  for a consumer's copy was found in the pages read. That is not permission to keep stale
  data.
- **Deletion on termination.** DPLA 11.3: stop using the Apple software and services, and
  erase all copies of the software and of "any information pertaining to the services".
  Apple may ask for written certification. Sections including 2.6 and 3.3 survive. Any
  design holding Apple-derived rows would need per-field provenance and a provable purge.
  How far the quoted phrase reaches into stored catalog responses is **unknown**; plan as
  if it covers them.
- **Change and revocation.** Apple may change, limit, suspend or end the Services at any
  time without notice (DPLA 2.8 and 12). Apple may change Program Requirements and the
  agreement, and continued use requires accepting the change (DPLA 4). Apple disclaims
  accuracy and timeliness of Services data (DPLA 2.8).

### 4. Attribution and branding

- Using the MusicKit APIs requires following the Apple Music Identity Guidelines
  (DPLA 3.3.6(D)); feed use does too (3.3.6(F)).
- Badges and lockups: Apple artwork only, never altered, translated or rebuilt. One Apple
  Music badge per communication, not dominant, listed first when other services' badges
  appear. A lockup used online must link to Apple Music. A lockup is not combined with a
  badge or shown beside other services' badges.
- Written approval is required for TV or print, high-visibility marketing formats, and
  custom photography or video showing Apple products; allow at least seven business days
  for a lockup review. The pages read state no approval for an ordinary web link.
- Feed previews additionally carry "provided courtesy of Apple Music".
- Attribution does not widen any use in sections 1 to 3.

### 5. Commercial use, cost and approvals

- **No general commercial data licence was found.**
- DPLA 3.3.6(D): no payment for, and no indirect monetization of, access to the Apple
  Music service through MusicKit, naming in-app purchase, advertising and requesting user
  information. Guideline 4.5.2(i) repeats this.
- DPLA 2.8: no end-user fee solely for access to or use of Apple Services, or for data
  they provide, and no selling of access. A paid GrooveMap tier or API containing Apple
  data would conflict.
- DPLA 2.8 also lets Apple introduce Service fees later, with notice.
- **Membership:** the Apple Developer Program is 99 USD per membership year, or local
  currency. Fee waivers exist for eligible nonprofits, accredited educational institutions
  and government entities that are legal entities; individuals, sole proprietors and
  single-person businesses are excluded.
- **Enrollment:** an Apple Account with two-factor authentication and legal age. An
  organization must be a legal entity with a D-U-N-S Number, an associated public website
  and domain email, enrolled by someone with authority to bind it; Apple may ask for
  further documents. The agreement must be accepted.
- **Tokens:** the MusicKit page says to create a media identifier and private key in
  Certificates, Identifiers & Profiles to sign developer tokens; the feed uses the same
  step. Requests for user data additionally need a Music User Token. Token lifetime and
  claim rules were not retrieved.
- **App distribution:** App Review applies to App Store apps; Guidelines 5.2.1 to 5.2.3
  require rights to third-party content and permission, on request, for third-party
  services. A website does not go through App Review, but the DPLA still applies to its
  MusicKit use.
- **Rate limits:** DPLA 2.8 says capacity and transaction limits may exist and Apple may
  impose or change them. No numeric limit was verified.
- **Cost of the rejected path:** the fee buys program membership, not data rights. No
  price for a data licence or Music Atlas was established.

### 6. Storefronts and ISRC ambiguity (design constraints, not measurements)

The retrieved API overview describes a storefront as a region-specific location from which
catalog information is retrieved. The Songs index lists an endpoint that fetches "one or
more songs" by ISRC values, and another that returns equivalent available content in a
storefront for given song IDs. The endpoint, storefront and song-object pages were not
retrieved, and nothing was measured. In particular, the index wording **does not by itself
prove** how many songs one ISRC returns.

If written permission ever allows a prototype, it should assume the following until
measurement shows otherwise:

| Concern | Constraint |
| --- | --- |
| Observation key | An observation is (storefront, Apple resource ID, observed-at time, source terms revision). A fact seen in one storefront says nothing about another. |
| Availability | Three states: observed present, observed absent in that storefront, and not queried. A missing result is never "not on Apple Music". |
| Cross-storefront identity | Do not assume one song ID is valid or equivalent everywhere. Record equivalence as an observation with its source storefront. |
| Localization | Names and text may vary by storefront or language; they are not canonical catalog names. |
| ISRC cardinality | One ISRC maps to zero, one or many candidate songs, for example on different albums or as different versions. Never pick the first, and never auto-merge. |
| Level of identity | An ISRC identifies a recording. It does not identify a release edition, so it cannot link a Discogs or MusicBrainz release by itself. |
| GrooveMap identity | ADR 0009 reserves the `isrc` namespace and does not mint it; ADR 0011 defers minting until a recording entity exists. The identity vocabulary has no Apple Music provider. Both would need decisions first. |
| Provenance and purge | Apple-derived fields stay separable per row and per field so they can be deleted (section 3). |

### Unknowns and open operator questions

| # | Unknown | Why it is open |
| --- | --- | --- |
| U1 | Does the evidence retrieval above stand, or must a person re-verify it? | Operator decision; see the retrieval disclosure. |
| U2 | Would Apple grant written permission for catalog enrichment, storage and redistribution, through the developer program, Music Atlas or another agreement, and on what price and terms? | Needs outreach, which this spike must not do. |
| U3 | Developer-token lifetime and claims; media-identifier eligibility; whether a free account can create one; whether the feed needs separate approval. | Token and feed request pages were not retrieved. The saved comparison page's per-tier marks did not survive text extraction. |
| U4 | Numeric rate limits, quotas and error behaviour. | Not found in the pages read; other documentation not retrieved. |
| U5 | Any caching, retention or refresh rule elsewhere in Apple's Documentation. | Only the pages in Sources were read. DPLA "Documentation" can add rules or exceptions. |
| U6 | Exact ISRC, storefront, equivalence, artwork and preview response behaviour, and which fields the feed's song, album and artist objects carry. | Those pages were not retrieved, and no API was called. |
| U7 | May GrooveMap keep or show an Apple Music ID or URL that it receives from an openly licensed source, such as a MusicBrainz URL relationship, without calling Apple? Does a plain text link need a badge? | The source's licence does not settle Apple's mark or link rules. Needs a field-level and legal review. |
| U8 | The reach of DPLA 11.3 over stored responses, and any regional or program-specific addendum. | Legal interpretation; negotiated terms not reviewed. |

## Verdict

**NO-GO.**

- Both documented data paths are purpose-limited. The API is limited to facilitating
  users' Apple Music subscriptions, and the feed to promoting Apple Music. Catalog
  enrichment, identity matching, analysis and redistribution through GrooveMap are outside
  both, whatever the request volume.
- Artwork and previews have narrower display-only conditions and cannot become GrooveMap
  assets.
- No express right to store catalog metadata was found, and termination carries an erasure
  duty.
- Membership, a token or the annual fee would not change any of this.

The verdict covers the public terms reviewed. It does not say Apple would refuse a written
agreement (U2). It also does not rule out a separate user-facing playback or playlist
feature, or a promotional surface, each built within MusicKit or feed terms. Neither was
evaluated, and neither supplies catalog data.

## Recommendation

1. Do not ingest, cache, redistribute or analyse Apple Music data, and do not add an Apple
   Music provider to catalog contracts, on current evidence. Do not buy membership or
   create keys for enrichment.
2. **Coverage measurement (`gm-design-9frs`):** record it as blocked on access rights.
   Sampling the API or feed to measure coverage or match precision is itself analysis for
   a purpose outside the permitted ones. Do not substitute web-player scraping, a
   third-party copy of Apple data, or invented samples. Its verdict should say that
   incremental value is unmeasured, not zero.
3. **Decision (`gm-design-d1hs`):** the evidence supports NO-GO. Reopen only if Apple
   gives written permission that names at least: catalog enrichment and ISRC matching;
   which fields may be stored and for how long; derived data; redistribution through
   GrooveMap's API and exports; commercial tiers; storefront scope; attribution; and what
   must be deleted on termination.
4. The operator decides U1 first, then whether any outreach for U2 is worth doing. If only
   outbound streaming links matter, a separate bead can examine U7 using openly licensed
   sources; this spike does not approve that use.
5. Recheck the DPLA revision and the feed restriction before relying on this record; Apple
   can change both.

## Sources

All retrieved 2026-12-01 UTC; see the [retrieval disclosure](#retrieval-disclosure).
Documentation pages were read from the JSON that serves each page
(`developer.apple.com/tutorials/data/documentation/….json`).

| Source | Revision shown | Used for |
| --- | --- | --- |
| [Apple Developer Program License Agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/): definitions, 2.6, 2.8, 3.3.6(D) and (F), 4, 11.3, 12 | `LYL262`, October 29, 2026 | Purpose limits, content rules, fees, deletion, changes |
| [Apple Music API](https://developer.apple.com/documentation/applemusicapi) | None shown | Scope, feed pointer, tokens, storefronts |
| [Songs](https://developer.apple.com/documentation/applemusicapi/songs-api) | None shown | ISRC and equivalence endpoint index |
| [Apple Music Feed](https://developer.apple.com/documentation/applemusicfeed) | None shown | Bulk scope, refresh, use restriction |
| [Enterprise Partner Feed](https://performance-partners.apple.com/epf) | None for the current notice | EPF withdrawal, Music Atlas pointer |
| [MusicKit](https://developer.apple.com/musickit/) | None shown | Media identifier and key, feed description |
| [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/): 4.5.2, 5.2 | Last updated October 16, 2026 | App-side conditions |
| [Apple Music Identity Guidelines](https://marketing.services.apple/apple-music-identity-guidelines) | None identified | Badges, lockups, approvals |
| [Apple Media Services Terms](https://www.apple.com/legal/internet-services/itunes/) | Last updated September 14, 2026 | Consumer-service use limits |
| [Apple Website Terms of Use](https://www.apple.com/legal/internet-services/terms/site.html) | Updated November 20, 2009 | Automated access and republication |
| [Compare memberships](https://developer.apple.com/support/compare-memberships/) | None shown | Capability listing only (see U3) |
| [What's included](https://developer.apple.com/programs/whats-included/) | None shown | Annual fee |
| [Enrollment](https://developer.apple.com/support/enrollment/) | None shown | Prerequisites and fee |
| [Fee waivers](https://developer.apple.com/help/account/membership/fee-waivers/) | None shown | Waiver eligibility |
