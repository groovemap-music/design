# Spike: TheAudioDB acquisition and reuse boundaries

- Bead: gm-design-7vqn (child of epic gm-design-zw2d, "Evaluate TheAudioDB as a GrooveMap data
  provider")
- Related: [Provider licensing and commercial use](../research/provider-licensing.md);
  gm-design-j57h (coverage and identity fit) and gm-design-k1gf (ingestion go/no-go) depend on
  this record.
- Retrieved: **2026-12-01 UTC** (2026-11-30 US Pacific). Every statement about TheAudioDB below
  is as of that date.
- This is a reading of published terms for engineering scope. It is not legal advice.

## Question

What may GrooveMap acquire from TheAudioDB, by which supported path, and what may it then store,
expose through its own APIs, redistribute, and use commercially? The answer is separated into
catalog metadata, images, user information, derived data, and service terms, and covers
attribution, deletion and update duties, app-store eligibility, cost, and approval.

## Method

Documents were read with plain `GET` requests to the provider's own documentation and policy
pages: the terms, privacy, refunds, pricing, about, API guide, artwork-types, and JSON-example
pages, the two published OpenAPI files, and `robots.txt`.

No account was created, no checkbox or consent dialog was accepted, nothing was bought, no API
key was used (including the published test key), no API data endpoint was called, no image was
downloaded, and no artist, album, track, or forum page was crawled. Nothing here measures what
the API actually returns; that is gm-design-j57h's subject.

The terms open with "By using our website at https://www.theaudiodb.com, you agree to abide by
these terms." Reading them is itself a website visit. No other act of acceptance took place.

### Sources

All were retrieved on 2026-12-01 UTC and returned HTTP 200. The hash identifies the bytes read
for this record. The captures are not committed, and a page with per-request markup may not hash
the same again.

| Key | Official source | SHA-256 (first 16 hex) |
| --- | --- | --- |
| T | [Terms of use](https://www.theaudiodb.com/docs_terms_of_use.php), "Last updated: 01/07/2025" | `b7159264dbeeb8fb` |
| G | [API guide](https://www.theaudiodb.com/free_music_api) (same bytes as `docs_api_guide.php`) | `9e6e9734ed1c7712` |
| P | [Pricing](https://www.theaudiodb.com/pricing) | `9ea33d4a5b48b9be` |
| A | [About](https://www.theaudiodb.com/about.php), undated | `6e23b761e506c8c9` |
| Pr | [Privacy policy](https://www.theaudiodb.com/docs_privacy_policy.php) | `1490d3995f6c6448` |
| R | [Refunds](https://www.theaudiodb.com/docs_refunds.php), "Last updated: 01/07/2025" | `1a40d6d1d806ea74` |
| J | [JSON examples](https://www.theaudiodb.com/docs_json) | `ee3fcbf0de3f8a12` |
| Art | [Artwork types](https://www.theaudiodb.com/docs_artwork.php) | `2e7cef0642809ce4` |
| O1 | [v1 OpenAPI](https://www.theaudiodb.com/api/spec/v1/openapi.yaml) | `f98a285061d976a6` |
| O2 | [v2 OpenAPI](https://www.theaudiodb.com/api/spec/v2/openapi.yaml) | `bd271fb2b1b5418e` |
| Ro | [robots.txt](https://www.theaudiodb.com/robots.txt) | `da92fabc75d6089b` |

The "01/07/2025" date does not say
whether it is 1 July or 7 January.

## Evidence

Quotations keep the source's spelling. "Silent" means no statement was found in the sources
above. Silence is recorded as an open point, not as permission.

### Governing terms (T)

The whole of the published terms that bear on reuse:

| Heading | Text |
| --- | --- |
| Content use | "You can scrape, copy and modify any content returned from the API, as long as you use the official end points. Please do not scrape our website. You also cannot remove or alter any copyright or trademark notices." |
| Free API Usage | "You may use our API to lookup data and artwork for your development projects. You cannot publish apps to an appstore unless you are a paid subscriber." |
| Paid API Usage | "You may use our API to develop apps and services as long as you stay within the rate limit. You can use our custom artwork in your projects but must mention us as the source of the data." |
| Copyright | "Most of our artwork is custom and is created by our users, you must not pass it off as your own and should link back to our website where appropriate. We comply with any DMCA requests within 24hrs for any copywrite claims. Any trademarked logos must be used 'As is' and should not be modifed in any way. You can check the 'strCreativeCommons' tag on artist artwork to make sure its CC licensed." |
| Third-party content | "You cannot use third-party content in the API unless you have the owner's permission or are legally permitted to do so." |
| Reselling | "You cannot resell our API in any way without specific permission." |
| Third-party access | "You are responsible for ensuring that any third parties you give access to the API comply with the terms of use." |
| Security | "You cannot compromise the security of the API or its technical processes. You also cannot create security vulnerabilities that could impact other users." |
| Liability | "The API provider may limit its liability for certain damages, such as lost profits or business interruption." |

The page also has refund, cancellation, and feedback clauses. It has no clause on caching or
retention periods, deletion, refresh, termination, what happens to stored content after a
subscription ends, notice of changes, availability, sublicensing, database rights, downstream
users of redistributed data, or machine-learning use.

### Supported acquisition paths

- **v1 JSON API** (`/api/v1/json/{key}/…`). The key is part of the URL path (G, O1). G says it is
  "visible to anyone who wants to poke around your web requests", so request URLs are
  secret-bearing and must not reach logs or traces.
- **v2 JSON API** (`/api/v2/json/…`, key in the `X-API-KEY` header). Premium only, and "the only
  version developed going forward" (G, O2).
- **Lookup keys.** v1 and v2 document artist, release-group (album), and recording (track) lookups
  by MusicBrainz ID (G, O1, O2). P lists "Lookup via MusicBrainz ID" as a paid feature, while G
  shows `-mb` examples on the free key with "Free Limit: 1". The two disagree.
- **No bulk path.** Neither OpenAPI file lists a dump, export, bulk, changed-since, or deletion
  endpoint. v2's artist discography is the largest documented list (limit 500, G).
- **Not supported:** website scraping (T). `robots.txt` has `Allow: /`; a crawler directive does
  not override the written request not to scrape the website.
- **Images** are fetched from URLs in returned JSON: "You can access any image from the front-end
  using the image URL from the returned JSON data" (G). Examples use `r2.theaudiodb.com`, with
  `/medium`, `/small`, and `/tiny` variants (G, Art). The terms do not say whether the image host
  is an "official end point", or whether copying and re-hosting images differs from linking.

### Access, cost, and rate limits

| Tier | Price shown | Rate limit (G, O1) | App-store publication (T) |
| --- | --- | --- | --- |
| Free | €0 per month (P) | 30 requests per minute | Not allowed |
| Single Developer / Premium | €8 per month (P); G says "$8 per month" | 100 per minute | Allowed for a "paid subscriber" |
| Small Business | €20 per month (P); lists "120 requests a min", "Private API Key", "Dedicated email support" | 120 per minute | Allowed for a "paid subscriber" |
| Lifetime | $295 individual, $999 business (P) | Not stated | Not stated beyond "paid subscriber" |

- A breach returns HTTP 429, and requests work again after a minute (G). O1 declares the same
  three limits. The sources do not say whether a limit is per key, per address, or per
  application.
- Free-tier result counts are capped per method; many show "Free Limit: 1" (G). The caps make the
  free tier unfit for catalog-scale enrichment even before any rights question.
- Test key: G and O1 give `123`; a G image caption and the J example URLs use `2`.
- Billing: T and R describe cancelling through PayPal or Patreon; R and Pr also name Paddle.
  Premium upgrades are refundable within 14 days (T, R).
- A payment or a key is an operator decision. This record authorizes neither.

### Catalog metadata

- T permits an API user to "scrape, copy and modify" returned content obtained through official
  endpoints. This is the broadest grant on the page. It names no recipient, duration, volume, or
  onward licence.
- It sits beside the third-party content condition, and the documented fields include material
  that TheAudioDB may not be able to license (J):
  - Biographies and descriptions in many languages. J's own album example ends a sentence of
    `strDescriptionEN` with the footnote marker "[14]". **Inference:** that text was copied from
    an encyclopedia article, probably Wikipedia, whose CC BY-SA terms the response does not carry.
    No documented field gives the author, source, or licence of a text.
  - `strTrackLyrics`. Lyrics are normally copyrighted works.
  - Music-video links, director, company, and view, like, and comment counts (`strMusicVid*`,
    `intMusicVid*`).
  - `strLastFMChart`, `intTotalListeners`, `intTotalPlays`, and iTunes trending charts (G).
    **Inference:** these come from services with their own terms. The sources do not state where
    the two counts come from.
  - Identifiers for other services, such as MusicBrainz, Discogs, AllMusic, and Wikidata IDs. An
    identifier's presence grants nothing for the content it points to.
- A says "We do not provide any music or copywrited works. We are strictly an artwork and
  metadata site." That self-description does not answer the third-party points above, and T
  leaves the burden with the API user.

### Images and logos

Three official statements do not agree on image rights:

| Statement | Source |
| --- | --- |
| Paid users "can use our custom artwork in your projects but must mention us as the source of the data." Users "must not pass it off as your own and should link back to our website where appropriate." | T |
| "Check the 'strCreativeCommons' tag on artist artwork to make sure its CC licensed." This implies that some artist artwork is not CC licensed. | T |
| "All user created content and fanart on this website is licensed under Creative Commons in the public domain." It links only to the Creative Commons home page and names no licence, version, or CC0. | A |

- `strCreativeCommons` appears in the terms and in none of the other sources: not in the J artist
  example, either OpenAPI file, G, or the artwork page. Whether the API still returns it, what
  values it takes, and which of an artist's many images it covers are unknown.
- No equivalent flag is mentioned for album, track, or label artwork.
- Uploaders agree they own the rights or are authorized to upload, and authorize TheAudioDB to
  use the content (A). The text does not grant API users a sublicence from uploaders.
- Documented types include covers, back covers, CD art, spines, label and artist logos,
  clear art, cutouts, and fan art (Art, J). Album covers and logos commonly belong to labels and
  artists whatever the uploader declared.
- Trademarked logos must be used "As is" (T). That is a handling condition, not a trademark
  licence.
- Whether the free tier may display artwork anywhere beyond "development projects" is not
  granted: T's artwork permission is under "Paid API Usage".

### User information

- Neither OpenAPI file documents an endpoint that returns a user account, profile, personal
  collection, or contributor name.
- Returned records do carry community aggregates such as `intScore`, `intScoreVotes`, `intLoved`,
  and `strReview` (J), plus most-loved lists (G, O1). T does not treat them separately from other
  returned content. Whether `strReview` is user-written, and under what licence, is unknown.
- The privacy policy (Pr) covers TheDataDB's handling of its own account holders, payments, and
  site analytics. It places no stated condition on catalog data an API user stores. It means a
  subscription would give the provider and Paddle the subscriber's email and payment data.
- Site use also requires accepting cookies, including session-replay tooling (Pr). That is a
  matter for whoever registers.
- Nothing in the sources requires or provides for sending GrooveMap user data to TheAudioDB.
  GrooveMap lookups should send catalog identifiers or names only.

### Derived data

- "Modify" is permitted for returned content (T). Silent: identity matches or aliases computed
  from the content, aggregates, genre or mood mappings, text or image embeddings, model training,
  recommendation use, and whether any derived output is free of the terms.
- Permission to modify does not remove a third party's rights in the input, and notices must stay
  intact (T).

### Redistribution, reselling, and third-party access

- No clause grants redistribution of returned content, as a dataset or through another API.
- "You cannot resell our API in any way without specific permission" (T). "In any way" is wide
  enough that a paid GrooveMap tier, commercial licence (ADR 0003), or public API that passes
  TheAudioDB content through could be treated as resale. The terms define neither "resell" nor a
  boundary between enrichment and pass-through.
- T anticipates that a user may give third parties access to the API, and makes the user
  responsible for their compliance. It does not say this covers sharing a key, a proxy, or
  republished data. P sells the business tier with a "Private API Key".
- GrooveMap is self-hostable. The sources do not say whether one subscription covers an
  organization, an application, or independent operators who run the same software, and nothing
  allows GrooveMap to ship a key to them.
- GrooveMap's source licence does not license provider data.

### Commercial use and app stores

- Paid users may develop "apps and services" within the rate limit (T). A says the project aims
  to serve "the open source and commercial communities". T never uses the word "commercial" and
  grants no commercial-use right in those terms, so a commercial service rests on the "apps and
  services" wording.
- App-store publication needs a paid subscription (T). The sources do not say which tier is
  enough, whether a server-side integration that feeds a published app counts, or whether an app
  already published stays eligible after cancellation.
- A subscription does not lift the third-party content or reselling conditions.

### Storage, deletion, and update duties

- **Storage:** copying is permitted (T). No maximum cache age, volume limit, or permanence grant
  is stated, either during a subscription or after it.
- **Deletion:** no duty for API users is stated, on cancellation, termination, or provider
  takedown. The provider says it acts on DMCA requests within 24 hours (T) and may remove content
  for other reasons (A). **Inference:** because third-party content may only be used with
  permission or a legal basis, a stored copy of removed material does not stay safe to use only
  because it was fetched first.
- **Updates:** no refresh interval or staleness limit is stated. No documented endpoint reports
  changes or removals, so a consumer can learn of them only by fetching records again. J records
  carry a `strLocked` flag whose meaning is not defined.
- **Terms changes:** no notice mechanism is stated. The terms would need to be re-read before any
  later reliance.
- **Contact:** A asks for removal requests and queries by email at `thedatadb (at) gmail.com`.

### Boundary by data category

"Not established" means GrooveMap should not do it on the published terms alone.

| Category | Fetch by official API | Cache for GrooveMap's own enrichment | Expose through GrooveMap APIs | Bulk export or redistribute | Attribution and handling |
| --- | --- | --- | --- | --- | --- |
| Factual metadata (names, years, formats, external IDs) | Permitted (free: development projects; paid: apps and services) | Copy and modify permitted; retention period unstated | Not established (resale clause; no redistribution grant) | Not established | Keep notices; name TheAudioDB as source and link back |
| Biographies, descriptions, reviews | Permitted to fetch | Not established per text: no source or licence field | Not established | Not established | Third-party condition applies |
| Lyrics, video and chart data, external play counts | Returned content | Not established | Not established | Not established | Third-party condition applies; exclude |
| Custom artwork (paid) | Permitted | Use "in your projects" permitted; re-hosting unstated | Not established | Not established | Must name TheAudioDB as source; never present as own; link back |
| Other artwork, covers, logos | URL is returned | Not established | Not established | Not established | CC status unverifiable from documented fields; logos unaltered |
| Community scores and votes | Returned content | As factual metadata; personal-data status not at issue in documented fields | Not established | Not established | As factual metadata |
| GrooveMap-derived matches and models | Not applicable | Modify permitted; derived rights unstated | Not established where it reveals provider content; unstated otherwise | Not established | Keep provider provenance so it can be removed |

The attribution entry for non-artwork rows is a recommendation: T's explicit "mention us as the
source of the data" sentence sits in the custom-artwork clause, and its link-back sentence in the
artwork copyright clause.

### Open operator questions

Each needs an operator decision or a written answer from the provider. None was sent, and no
account, acceptance, or payment was made to answer them.

Operator decisions:

1. May gm-design-j57h use the published free test key for a bounded, non-published coverage
   measurement? T permits free lookups for development projects, but using the API means working
   under the terms, which this bead was not authorized to accept.
2. Is any paid tier approved, which one, and under whose identity and payment details? Lifetime
   prices are shown, but their terms are not.
3. Is legal review required before any provider content reaches a GrooveMap user?

Questions for the provider, to be answered in writing:

1. May a commercial, publicly reachable service show returned metadata to its users and return it
   from its own API? Where is the line to "reselling our API"?
2. May content be stored persistently? For how long, with what refresh interval, and must it be
   deleted on cancellation?
3. May bulk extracts, backups restored by others, or public datasets include it?
4. Which licence, by name and version, applies to user-created text and artwork? Does the About
   page statement bind API reuse, and how does it fit the paid-use and attribution conditions?
5. Is `strCreativeCommons` still returned? Which images and values does it cover, and what is the
   rule for album, track, and label art?
6. What are the sources and licences of biographies, descriptions, reviews, lyrics, charts, and
   play counts?
7. May images be copied, resized, and served from GrooveMap's storage, or only linked?
8. How are takedowns and corrections communicated to API users?
9. Does one subscription cover an organization and its app-store apps? What must self-hosted
   operators obtain?
10. Are matching, embeddings, recommendation features, and model training on returned content
    allowed, and who may use the outputs?
11. Which tier is needed for MusicBrainz-ID lookups and for app-store publication?
12. Is any sustained or catalog-scale rate, bulk delivery, or availability commitment on offer?

## Verdict

**NO-GO** for ingesting TheAudioDB content into GrooveMap for serving or redistribution on the
published terms, with or without an ordinary subscription.

The verdict is not that the provider forbids integration. Its terms allow copying and modifying
content from official endpoints, and paid apps and services. It is NO-GO because the published
terms do not establish what GrooveMap's use depends on:

1. exposing provider content through GrooveMap's own API, against an undefined ban on reselling
   "in any way" without permission;
2. how long a copy may be kept, and what must happen on cancellation or takedown;
3. which images and long texts are licensed at all, given conflicting Creative Commons
   statements, a licence flag absent from the API documentation, and a third-party condition that
   leaves clearance to the API user; and
4. what self-hosted operators and bulk recipients may do.

The verdict covers production use. It does not decide gm-design-k1gf, and it neither approves nor
prohibits a development-only measurement, which waits on operator decision 1.

## Recommendation

1. Add no TheAudioDB connector, stored content, API field, image, or app feature now. Do not buy a
   subscription as a substitute for the missing permissions.
2. If the epic's value case justifies it, have the operator put the provider questions to
   TheAudioDB. Reopen this verdict only on a written answer covering at least questions 1, 2, 4,
   6, and 9, or on revised terms that answer them.
3. If the operator approves a measurement, keep it bounded: official JSON endpoints only, at no
   more than the tier's rate limit and preferably well below it; no website scraping; no images
   downloaded; raw responses kept out of Git and deleted when it ends; only aggregate counts
   published; the key kept out of URLs in logs, traces, and committed files.
4. If permission arrives, start narrower than the grant requires:
   - enrichment keyed by MusicBrainz or provider ID, never a source of canonical identity
     (ADR 0009);
   - factual fields only at first, leaving out lyrics, biographies, descriptions, reviews, video
     and chart data, external play counts, and all images until each is cleared;
   - per-value provenance with retrieval time, so one record or the whole provider can be purged;
   - exclusion from bulk exports, public datasets, embeddings, and model training unless the
     permission names them;
   - visible "TheAudioDB" source credit with a link, and notices preserved;
   - a stated refresh interval, re-fetch to detect removals, a takedown path, and purge on
     cancellation unless the permission says otherwise.
5. Re-read the sources before relying on this record for implementation.

The existing TheAudioDB row in
[Provider licensing and commercial use](../research/provider-licensing.md) summarizes what the
terms allow for apps and services. It does not establish ingestion or redistribution rights; this
record governs that narrower question.
