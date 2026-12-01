# Cover Art Archive acquisition and reuse boundaries

Status: NO-GO for acquiring, storing, redistributing or commercially displaying images
Evidence date: 2026-12-01 UTC (2026-11-30 local)
Spike: `gm-design-epff`
Epic: `gm-design-cr1r`

This is an engineering reading of public documents, not legal advice.

## Question

May GrooveMap, which has a commercial licensing path
([ADR 0003](../adr/0003-agpl-commercial-licensing.md)), acquire Cover Art Archive (CAA) data?
Through which supported paths, under which licence, attribution, storage, redistribution,
deletion and cost conditions? Does GrooveMap already have an artwork path that new ingestion
would duplicate?

## Method

- Read the official MusicBrainz, MetaBrainz, CAA and Internet Archive (IA) pages listed under
  [Sources](#sources), all retrieved on the evidence date.
- Read MetaBrainz's published source for the redirect service and the server's cover-art schema,
  serializer and export script, from each repository's `master` branch. That is not proof of what
  is deployed.
- Observed a few live requests, all for the sample release in the API documentation: two
  followed `HEAD` chains (the image listing and `front-250`), one `index.json` read, one
  MusicBrainz `/ws/2/release` lookup and two IA item-metadata reads. No image body was
  downloaded. No account, key, agreement, payment, upload or crawl.
- Identification caveat: some documentation and source fetches sent a User-Agent contact
  address that was composed for this spike and was never
  confirmed as a working contact. The live API checks named the GrooveMap GitHub organization
  URL instead. A future client must send a confirmed contact.
- Searched local sibling checkouts with default `rg`, which skips ignored, hidden and binary
  files, so this was not an exhaustive scan. The narrower code searches left out `design` and the
  planning archive, and some left out `deployment` and `infra`.

### Access-order disclosure

**Provider pages were fetched before their terms and `robots.txt` had been read.** The first batch
(MusicBrainz, MetaBrainz, `coverartarchive.org` and the IA terms page) ran at 03:43Z; the three
`robots.txt` files were fetched at 03:44:18–23Z, in the middle of the second batch, and were not
reviewed until the dispatcher raised the rule later. All automated requests to provider sites had
finished by then, and none was made afterwards. Downloaded copies stay outside the repository.

What the saved copies show:

- `musicbrainz.org/robots.txt`, for `User-agent: *`, sets `Crawl-delay: 2` and disallows, among
  other paths, `/ws`, `/search`, `/tag/` and `/report/`. The `/doc/` and `/statistics/` paths used
  here are not listed. **The batch fetches were spaced by a 1.5-second pause, under that delay,
  and one `/ws/2/release` lookup was on a disallowed path.** The API documentation invites API
  clients at one request per second [S6]; how that relates to this `robots.txt` is unresolved.
- `coverartarchive.org/robots.txt` allows all paths.
- `archive.org/robots.txt` disallows `/control/` and `/report/`; neither was requested.
- A keyword search for robot, crawl, scrape, spider, automated, bot, bulk, harvest and mining
  language in the saved terms, policy and API texts found no clause barring automated access.
  This does not show that none exists: the current IA terms were not retrieved, and other
  MetaBrainz policies, such as its code of conduct, were not read.
- No `robots.txt` was read for `metabrainz.org`, `web.archive.org` or `help.archive.org`.

### Request log

Times are UTC on 2026-12-01. For saved pages they are the local file's modification time; for
live checks they come from response headers or command order. Redirects were followed.
All URLs are `https`.
`{sample}` stands for the release MBID in the API documentation's first example [S1].

| Time | URLs requested (host and path) |
| --- | --- |
| 03:43:17–03:43:44 | `musicbrainz.org/doc/`: `Cover_Art_Archive/API`, `Cover_Art`, `Cover_Art_Archive`, `About/Data_License`, `MusicBrainz_API`, `MusicBrainz_API/Rate_Limiting`, `MusicBrainz_Database`; `coverartarchive.org/`; `archive.org/about/terms.php`; `metabrainz.org/`: `social-contract`, `gdpr`, `datasets`, `supporters/account-type` |
| 03:44:02–03:44:30 | `musicbrainz.org/doc/`: `Copyright_and_DMCA_Compliance`, `Data_Removal_Policy`, `How_to_Add_Cover_Art`, `MusicBrainz_Database/Download`, `Live_Data_Feed`; `metabrainz.org/privacy`; `archive.org/metadata/mbid-{sample}/metadata`; `archive.org/developers/`: `ias3.html`, `md-read.html`; `help.archive.org/help/rights/`; `robots.txt` on `archive.org`, `coverartarchive.org`, `musicbrainz.org`; `raw.githubusercontent.com/metabrainz/artwork-redirect/master/README.md` |
| 03:44:56–03:45:11 | `web.archive.org/web/20210102041001id_/` (requested as `2020id_`) and `/web/20241130085839id_/`, and `/web/2026id_/` (served `20261022223159`), of the IA terms URL; `archive.org/wayback/available?url=archive.org/about/terms.php`; `archive.org/offshoot_assets/index-BkfLSpFB.js` |
| 03:45:23–03:45:39 | `raw.githubusercontent.com/metabrainz/`: `musicbrainz-server/master/` `admin/sql/caa/CreateTables.sql`, `admin/sql/caa/CreateViews.sql`, `admin/sql/CreateTables.sql`, `lib/MusicBrainz/Script/MBDump.pm`, and `artwork-redirect/master/artwork_redirect/request.py`; `musicbrainz.org/doc/`: `Cover_Art/Types`, `Development/JSON_Data_Dumps`, `MusicBrainz_API/Search/ReleaseSearch`; `archive.org/metadata/mbid-{sample}` |
| 03:46:03–03:46:15 | `HEAD coverartarchive.org/release/{sample}` and `.../front-250`, following to `archive.org/download/` and the IA hosts `dn711103.ca.archive.org` and `ia801604.us.archive.org`; `musicbrainz.org/ws/2/release/{sample}?fmt=json`; `raw.githubusercontent.com/metabrainz/`: `musicbrainz-server/master/` `.../JSON/2/Release.pm` [S18], `admin/sql/CreateTypes.sql`, `admin/sql/caa/CreateTriggers.sql`, and `artwork-indexer/main/README.md` (404) |
| 03:46:27–03:46:58 | `musicbrainz.org/statistics/coverart`; `GET coverartarchive.org/release/{sample}` (JSON listing, via IA redirects); `raw.githubusercontent.com/metabrainz/musicbrainz-server/master/`: `lib/MusicBrainz/Script/DatabaseDump.pm`, `admin/ExportAllTables`, `lib/MusicBrainz/Script/DatabaseDump/PublicFull.pm` (404) |

## Evidence

References such as [S1] point to [Sources](#sources).

### Rights, separated by kind of material

| Material | What the official source says | Consequence |
| --- | --- | --- |
| Images | "All images are copyrighted by their respective copyright owners." [S3] The collection is for archival purposes and publicly accessible; "Use the images at your own risk"; respect the rights of artists and labels. [S2] The MusicBrainz dataset does not contain cover art. [S5] | No licence is granted to GrooveMap. CC0 on catalog data does not reach the images. Public availability is not permission. |
| MusicBrainz core data | CC0. It includes release and release-group identity. [S5], [S7] | Release MBIDs and release-to-release-group links may be stored and redistributed. |
| CAA database tables | `mbdump-cover-art-archive.tar.bz2` is **CC BY-NC-SA 3.0**. It holds the links between MusicBrainz and CAA, not images. [S8] The published schema has image id, release, comment, edit, ordering, upload date, MIME type, file sizes, types and the chosen release-group release. [S16] | The bulk metadata path is noncommercial, with attribution and share-alike. It is **not** CC0. |
| CAA `index.json` | Documented fields are image and thumbnail URLs, types, front, back, comment, approved, edit and id, plus the release URL. [S1] One live sample had exactly these keys. | No licence is stated for the JSON. **Unknown.** It overlaps the NC-licensed tables, so do not treat it as CC0. |
| Per-image rights | The API page says the metadata lets users "determine what cover art can be used for", but its documented fields include no licence, rights holder, photographer or credit field. [S1] The DMCA page says MusicBrainz supports crediting image authors "as much as possible". [S4] | Rights cannot be filtered or proven by machine through the documented API. `approved` is an editorial state of the MusicBrainz edit system, not a rights clearance. |
| `cover-art-archive` summary in `/ws/2/release` | `artwork`, `front`, `back`, `count`, `darkened`. [S18], observed live [S20] | The field's licence class is **unknown**. |
| User information | Account edits are associated with a username. [S13] Edit and editor dumps are CC BY-NC-SA 3.0. [S8] IA's sample item names `caa@musicbrainz.org` as uploader. [S21] | Do not ingest uploader, editor, edit-note or edit-history data. `edit` ids and free-text `comment` values are community contributions. |
| Derived data | CC BY-NC-SA 3.0 requires attribution, noncommercial use and share-alike for distributed adaptations. [S5], [S8] No source read addresses thumbnails, perceptual hashes, colour palettes, OCR text or embeddings made from the images. | CC0 status cannot be assumed for anything derived from the images or the NC tables. Whether any image derivative is lawful is **unknown**. Resizing does not clear the underlying rights. |
| MusicBrainz documentation | CC BY-NC-SA 3.0. [S5] | Quote briefly and link; do not copy pages into product. |

### Service terms

**Internet Archive.** The images are uploaded to and served from IA servers. [S3], [S4] The CAA
policy page points readers to IA's terms. [S2] The readable text found is IA's Terms of Use dated
31 December 2014, taken from a Wayback Machine capture of 2024-11-30. [S11] It says:

- access to the Collections "is granted for scholarship and research purposes only";
- the user certifies that use of the Collections is limited to noninfringing or fair use under
  copyright law;
- a declared Creative Commons or other licence may be relied on, to the extent the user trusts
  the declarer;
- content is provided as is, the user bears the risk and indemnifies IA, and IA does not warrant
  that it is noninfringing or legally accessible.

The current page at `archive.org/about/terms` renders only with JavaScript, and neither the plain
fetch nor the 2026-10-22 capture returned its text, so **whether the 2014 text is still current is
unverified**. IA's rights help page, read live, agrees that IA does not guarantee copyright status
and that use must be noninfringing and lawful. [S12] Its discussion of "non-commercial use" treats
subscription and ad-supported delivery as commercial and says navigation can become re-hosting,
but IA presents it as a proposed definition, not as the licence of CAA images.

**MetaBrainz and MusicBrainz.** Noncommercial use of the MusicBrainz web service is free; for
commercial use MusicBrainz points to its commercial plans or asks to be contacted. [S6] Companies
with current or expected revenue are asked to choose a commercial support tier; authors of
open-source software using the data are directed to the non-profit commercial tier. [S9] The
social contract welcomes commercial use of MetaBrainz content, but says it is not legally binding
and defers to each product's licence pages. [S14] Neither page grants any right in cover images.

### Commercial use, storage, redistribution and attribution

| Duty or right | Images | CAA metadata | MusicBrainz identifiers |
| --- | --- | --- | --- |
| Commercial use | No grant. Needs a per-image licence, a rights-holder permission or a legal basis such as fair use. The 2014 IA terms also limit access to scholarship and research. | Bulk tables: no, under CC BY-NC-SA 3.0, without a separate commercial licence. [S7] API JSON: unknown. | Yes (CC0). |
| Store | No grant. No source read sets a permitted cache or retention period. | Tables: noncommercial only. JSON: unknown. | Yes. |
| Redistribute (API, exports, mirrors, bundled assets) | No grant. | Tables: noncommercial, share-alike. JSON: unknown. | Yes. |
| Attribution | No image attribution rule or credit field was found. Attribution would not cure missing permission. | Tables: credit MusicBrainz and share alike. | Not required by CC0; keep provenance anyway. |

MusicBrainz displays the images by deep linking to IA servers [S4], and says that because of
copyright and licensing issues its own site shows art only from CAA and approved sites. [S15]
That describes MusicBrainz's practice. It is not a grant to third parties to deep link. If a
browser loads an image this way, IA can receive the user's IP address, User-Agent and the page
that included it. [S13]

### Supported acquisition paths

| Path | Notes |
| --- | --- |
| `GET`/`HEAD coverartarchive.org/release/{mbid}/` | JSON listing, by redirect to `index.json`. 404 for an unknown release. [S1] |
| `/release/{mbid}/front`, `/back`, `/{id}`, each optionally `-250`, `-500`, `-1200` | 307 redirect to IA. A redirected thumbnail may still be 404. [S1] |
| `/release-group/{mbid}/` and `/front[-size]` | Listing or front image borrowed from one release in the group. [S1] |
| MusicBrainz `/ws/2/release/{mbid}` | Presence summary. At most one request per second per client application, with a meaningful User-Agent; the per-IP limit is also about one per second. [S6], [S10] Its rate page asks clients not to poll for changes. [S10] |
| Cover-art database dump, and the Live Data Feed for updates | Dump is CC BY-NC-SA 3.0 [S8]; replication packets are too [S22]. Tables only, no images. |
| IA item metadata API, `archive.org/metadata/mbid-{mbid}` | Documented read API with per-file sizes and checksums. [S23] It is IA's interface, not the one the CAA page names. |

`musicbrainz.org/robots.txt` disallows `/ws` to crawlers and sets `Crawl-delay: 2`; see the
disclosure above. `coverartarchive.org/robots.txt` allows all paths, which is not a licence.

The API page says all requests to fetch cover art "must go through the coverartarchive.org
service". [S1] No source read offers a bulk image dump or authorizes bulk image download. Scraping
website pages is not needed and is not a supported path.

**Rate limits.** The CAA page says there are "currently no rate limiting rules" for
`coverartarchive.org`, yet the same page lists a 503 for exceeding the rate limit. [S1] That does
not describe limits on the IA download servers behind the redirect; no numeric download limit was
found (**unknown**). The IA S3 page's `503 SlowDown` guidance concerns uploads and deletes.
[S24] The lack of a published limit is not permission for bulk transfer.

### Exact edition versus release-group fallback

CAA indexes images by MusicBrainz release id, that is, by edition. [S2] MusicBrainz asks uploaders
to match barcode and format [S25] and offers the release-group image for users who want a "best"
canonical image regardless of edition. [S15]

The published redirect code picks the release-group image from releases that have a front image,
in this order: the release explicitly chosen for the group; then images not typed
`Raw/Unedited`; then earliest release date. [S17] The API page instead says the release-group
endpoints return 404 when the community has not chosen an image. [S1] **Documentation and source
disagree**; which behavior is deployed was not tested.

So a release-group result is evidence about the album, not about the user's pressing. It must be
labeled as a fallback, must record the source release MBID (the listing returns it), and must
never be used as evidence for edition matching or identifier claims. A Discogs release or master
needs a trustworthy mapping to an MBID first; a missing mapping must yield no art, not a
title-and-artist guess.

The redirect code also follows release and release-group MBID redirects after merges. [S17] A
stored final IA URL would bypass that, so any stored reference should be the MBID and image id, or
the `coverartarchive.org` URL.

### Takedown, deletion, update and invalidation

- A copyright holder who objects is told to ask `info@archive.org` to remove the image from IA.
  [S4] The same page gives `copyright@metabrainz.org` for DMCA notices about MetaBrainz sites and
  requires a link to the infringing material. IA's 2001 copyright policy lets IA remove or disable
  content and lists what a notice needs. [S11] IA's help page describes counter-notices and
  possible restoration after 10 to 14 days. [S12]
- MusicBrainz's data removal policy concerns factual database entries, not images. [S26]
- **No source read states a deletion deadline, recheck interval, removal feed or notification for
  downstream copies.** No stated duty is not permission to keep a removed image: anyone holding a
  copy has their own copyright exposure and would need their own notice channel and purge.
- Available signals: the image disappears from `index.json`; CAA returns 404; the release summary
  sets `darkened`. [S18] The schema allows `absent`, `present` and `darkened` [S19]; reading
  `darkened` as an IA takedown is an inference from the name, not a documented definition. IA's
  metadata API can return extended error 104, "Item was deleted", when requested. [S23]
- Images can be added, reordered, retyped and re-chosen as front [S25], so `front` is mutable.
  The API page says an image's file name is allocated at upload and never changes. [S1] That
  makes the id stable; it does not keep the file available.
- One observation: the sample thumbnail was served with `Cache-Control: max-age=21600` (six
  hours). The `index.json` response had `ETag` and `Last-Modified` and showed no
  `Cache-Control`. [S20] An HTTP cache header is not a retention licence.

### Availability

No service-level agreement was found. IA's terms give no warranty of uninterrupted access [S11],
and MetaBrainz's non-binding social contract disclaims warranty for its databases and software.
[S14] On the evidence date the MusicBrainz documentation pages carried a banner saying cover-art
thumbnail generation had a large backlog at IA. [S1] Delivery crosses two operators:
`coverartarchive.org`, then IA. Any display needs a placeholder for 404, 503, timeouts and missing
thumbnails.

### Size and cost

MusicBrainz's statistics page, marked "Last updated: 2026-12-01", reports **4,039,622 releases
with cover art (67.6%)** and **7,752,477 pieces of cover art**. [S27] This is MusicBrainz-wide;
coverage of GrooveMap's catalog is **unknown**.

No per-request or per-image CAA fee was found. Listed monthly support amounts start at: Non-profit
and Stealth Start-Up $0, Bronze $100, Silver $600, Gold $1,250, Unicorn $2,000 US. [S9] No page
read says a tier covers CAA, and a MetaBrainz tier cannot license third-party image copyright.
Sign-up needs a MetaBrainz account with a verified email address [S9] and was not attempted.
Per-image permissions and legal review have **unknown** cost. IA approval requirements and any fee
for commercial use are **unknown**.

Storage arithmetic below is **illustrative only**. The sizes are the smallest and largest seen in
the one sample item (six images) [S21], which is not a representative sample or a mean. It excludes
replicas, backups, bandwidth and object-count overhead.

| Hypothetical mirror (not authorized) | Per-object range used | Arithmetic total |
| --- | --- | --- |
| One 250 px front per release with art | 7.9–17.8 KB | 32–72 GB |
| One 500 px front per release with art | 27.7–55.3 KB | 112–224 GB |
| One 1200 px front per release with art | 40.7–258 KB | 0.16–1.04 TB |
| Every original piece | 0.076–2.45 MB | 0.59–19 TB |

The counts of releases with art are not counts of releases with a *front* image, so the first three
rows are further approximations.

### Existing GrooveMap artwork paths

Checked revisions: `catalog-api` 657f862, `database-schema` 76d70f0, `graph-explorer` c9d7aef,
`mcp-server` d0b46c2, `discogs-ingestion` 2660918, `musicbrainz-ingestion` 6152900,
`musicbrainz-sql-loader` 9ec26ee. These are local heads and may trail their remotes.

- **No artwork acquisition, storage or display path was found** in the searches described above.
- `catalog-api/api/queries/insights_pg_queries.py` counts a `with_image` field that its comment
  says is always zero, because Discogs dumps contain no image element. The field is left out of
  the completeness score. It is a counter, not an artwork path.
- The `<img>` matches shown for the graph explorer's `index.html` are GrooveMap logos.
- `parse_mb_release_line` in `musicbrainz-ingestion` builds an explicit field list without
  `cover-art-archive`. Whether MusicBrainz JSON dump records carry that object was not checked.
- `musicbrainz.releases` already holds `mbid`, `release_group_mbid` and `discogs_release_id`, so a
  CAA reference can be formed from existing identity data without a new ingestion service or
  copied images. Their completeness is unmeasured.
- Discogs images are Restricted Data under Discogs's terms, as recorded in
  [the provider licensing research](../research/provider-licensing.md); they are not a substitute
  route. This spike did not re-verify that entry.

The JSON dumps are mostly CC0, with `annotation`, `genres`, `ratings` and `tags` listed as
CC BY-NC-SA 3.0. [S28] A field missing from that list is not by itself proof that cover-art
summary data in a dump is CC0, and CC0 would never extend to the images.

### Explicit unknowns

1. The current IA terms text, and whether "scholarship and research purposes only" applies to
   public CAA image delivery today.
2. Whether a third-party commercial product may deep link CAA images for end users.
3. Any lawful basis for display or caching in each jurisdiction GrooveMap serves, including fair
   use or fair dealing, and who would bear that risk.
4. The licence of CAA `index.json` and of the web service's cover-art summary.
5. IA download rate limits, bulk-transfer rules and availability commitments.
6. Removal notice, deadlines and meaning of `darkened`.
7. Cache and retention limits; the status of resized or derived artifacts.
8. Deployed release-group selection behavior.
9. GrooveMap catalog coverage, mapping quality, image sizes and front availability.

## Verdict

**NO-GO**

NO-GO for ingesting, mirroring, caching server-side, bundling, redistributing or commercially
displaying CAA images, and for deriving data from them. No source read grants those rights, every
image is stated to be copyrighted by its owner, the API documents no per-image licence field, and
the latest readable IA terms limit access to scholarship and research. The NC-licensed cover-art
tables are also NO-GO for GrooveMap's commercial paths without a separate licence.

This verdict does not restrict MusicBrainz CC0 identifiers GrooveMap already holds. It does not
decide that deep linking is unlawful; it finds no permission on which to ship it.

## Recommendation

1. Add no artwork ingestion, image store, image proxy or CAA-derived field. There is no existing
   artwork path to extend or replace.
2. Let `gm-design-1hm4` measure identity fit from CC0 identifiers GrooveMap already holds, using
   MusicBrainz's published aggregate counts for context. Do not download images. Before using the
   cover-art dump, even to measure, decide whether that use is noncommercial; keep its output out
   of product and redistributable artifacts. Do not loop the web service or CAA over the catalog:
   at one request per second, 4 million lookups would take about 47 days, and a bulk run is not
   something these sources authorize.
3. Feed this NO-GO into `gm-design-lgzy`. Reopen only for a reference-only design: no stored or
   proxied bytes, exact edition first, a visibly labeled release-group fallback, a link to the
   MusicBrainz release, a placeholder on failure, a kill switch and per-image suppression, and a
   user privacy disclosure. That design is **not approved here**. It needs all of the gates below.

### Open operator questions

None of these was acted on: no contact was made, no account created and no terms accepted.
Until questions 1 and 6 are answered, make no further automated requests for this evaluation.

1. Will the operator read the current IA terms in a browser and record the text and date?
2. Will the operator ask IA (`info@archive.org`) in writing whether a commercial product may deep
   link or cache CAA images, under what conditions and limits, and how removals are signalled?
3. Will the operator ask MetaBrainz about commercial use of the web service and cover-art
   metadata, the `index.json` licence, and whether a support tier is required or covers any of it?
4. Will qualified counsel decide whether any legal basis supports reference-only display, in which
   jurisdictions, and with what notice-and-takedown process?
5. Is GrooveMap's intended deployment commercial, noncommercial or both, and which tier, if any,
   would the operator accept?
6. Will a person check in a browser whether MetaBrainz, MusicBrainz or IA terms restrict
   automated access or copying, and whether the `/ws` rule in `musicbrainz.org/robots.txt`
   applies to documented API clients? This also decides whether `gm-design-1hm4` may send any
   live request.

## Sources

All retrieved 2026-12-01 UTC (2026-11-30 local). Pages change; recheck before relying on them.
MusicBrainz documentation revisions are shown where the page printed one.

| Ref | Source |
| --- | --- |
| S1 | [Cover Art Archive / API](https://musicbrainz.org/doc/Cover_Art_Archive/API) (revision 77795) |
| S2 | [Cover Art Archive, policy](https://musicbrainz.org/doc/Cover_Art_Archive) (revision 77786) |
| S3 | [coverartarchive.org home](https://coverartarchive.org/) |
| S4 | [Copyright and DMCA compliance](https://musicbrainz.org/doc/Copyright_and_DMCA_Compliance) (revision 77702) |
| S5 | [Data license](https://musicbrainz.org/doc/About/Data_License) (revision 68951) |
| S6 | [MusicBrainz API](https://musicbrainz.org/doc/MusicBrainz_API) |
| S7 | [MusicBrainz Database](https://musicbrainz.org/doc/MusicBrainz_Database) (revision 78416) |
| S8 | [Database download and dump licences](https://musicbrainz.org/doc/MusicBrainz_Database/Download) (revision 77812) |
| S9 | [MetaBrainz support tiers](https://metabrainz.org/supporters/account-type) |
| S10 | [API rate limiting](https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting) (revision 78895) |
| S11 | [IA Terms of Use, privacy and copyright policy, 2024-11-30 capture](https://web.archive.org/web/20241130085839/https://archive.org/about/terms.php) (terms dated 2014-12-31; policies 2001-03-10); [live page](https://archive.org/about/terms), text not retrieved |
| S12 | [IA help: rights](https://help.archive.org/help/rights/) |
| S13 | [MetaBrainz privacy policy](https://metabrainz.org/privacy) |
| S14 | [MetaBrainz social contract](https://metabrainz.org/social-contract) |
| S15 | [Cover Art](https://musicbrainz.org/doc/Cover_Art) (page says its documentation team has not reviewed it) |
| S16 | [Cover-art schema source](https://github.com/metabrainz/musicbrainz-server/blob/master/admin/sql/caa/CreateTables.sql) |
| S17 | [Redirect service source](https://github.com/metabrainz/artwork-redirect/blob/master/artwork_redirect/request.py) |
| S18 | [Release JSON serializer source](https://github.com/metabrainz/musicbrainz-server/blob/master/lib/MusicBrainz/Server/WebService/Serializer/JSON/2/Release.pm) |
| S19 | [Server type definitions](https://github.com/metabrainz/musicbrainz-server/blob/master/admin/sql/CreateTypes.sql) |
| S20 | Live observations of the documented sample: [CAA listing](https://coverartarchive.org/release/76df3287-6cda-33eb-8e9a-044b5e15ffdd), its `front-250` headers, and the [web service lookup](https://musicbrainz.org/ws/2/release/76df3287-6cda-33eb-8e9a-044b5e15ffdd?fmt=json) |
| S21 | [IA item metadata for the sample](https://archive.org/metadata/mbid-76df3287-6cda-33eb-8e9a-044b5e15ffdd) |
| S22 | [Live Data Feed](https://musicbrainz.org/doc/Live_Data_Feed) (revision 76326) |
| S23 | [IA Item Metadata API: read](https://archive.org/developers/md-read.html) |
| S24 | [IA S3-like API](https://archive.org/developers/ias3.html) |
| S25 | [How to add cover art](https://musicbrainz.org/doc/How_to_Add_Cover_Art) (revision 79061) |
| S26 | [Data removal policy](https://musicbrainz.org/doc/Data_Removal_Policy) (revision 77694) |
| S27 | [Cover art statistics](https://musicbrainz.org/statistics/coverart) |
| S28 | [JSON data dumps](https://musicbrainz.org/doc/Development/JSON_Data_Dumps) (revision 76350) |
