# Spike: setlist.fm acquisition and reuse boundaries

Status: **NO-GO** under the published terms. Do not ingest, retain, or redistribute
setlist.fm data.  
Evidence date: 2026-11-30 (retrievals are stamped 2026-12-01 UTC)  
Spike: `gm-design-235o`  
Epic: `gm-design-vlez`. Downstream: `gm-design-qozh` (coverage and identity fit),
`gm-design-6b1k` (ingestion decision)

This is an engineering reading of public terms and documentation. It is not legal advice.

## Question

May GrooveMap acquire concert dates, venue locations, and songs performed live from
setlist.fm, store them, derive data from them, and serve them through GrooveMap? If so,
under which access path, attribution, retention, update, cost, and approval conditions?
Can the documented data be mapped to GrooveMap identities without treating a song label
as an identified work or recording?

**GO** requires published terms, or a written agreement already held, that permit all of
the following: commercial use, persistent storage, derived data, redistribution through
GrooveMap's API, and a usable update path. Anything less is **NO-GO** for ingestion.

## Method

I read public legal and documentation pages with one-off `curl` requests, about one
second or more apart.

| Source | What was requested |
| --- | --- |
| [Terms of Use](https://www.setlist.fm/help/terms) | The page, once. It shows "Last Updated: October 14, 2019". |
| [API terms link](https://www.setlist.fm/help/api-terms) | Once. It redirected to `/help/terms`. The extracted text was identical to the first retrieval. |
| [API documentation 1.0](https://api.setlist.fm/docs/1.0/index.html) | The index, the data-type and resource lists, 16 JSON data-type pages, 15 resource pages, and the static interactive-UI shell. No request was made through that UI. The `swagger.json` path it names returned 404. |
| [www robots.txt](https://www.setlist.fm/robots.txt) and the `api.setlist.fm` equivalent | The first does not disallow `/help/` for general agents. The second returned 404. |
| MusicBrainz relationship types: [artist](https://musicbrainz.org/relationships/artist-url), [place](https://musicbrainz.org/relationships/place-url), [event](https://musicbrainz.org/relationships/event-url) | One page each, used only for the identity-mapping finding. |

No account was created, no key was requested or used, no term was accepted through a
form, no payment was made, no one was contacted, and no API endpoint, setlist, artist,
venue, or user page was requested.

**A limit of this method.** The Terms say that visiting the site is agreement to them,
and their license conditions prohibit retrieving or reproducing site content with "any
computer program" or other "manual or automatic device, tool, or process", with an
exception for public search engines. robots.txt does not narrow that clause. I
retrieved the Terms with `curl` before I had read it. After reading it, the only further
request to a `www.setlist.fm` page was the API terms link that the documentation names
as the governing document. I therefore did **not** retrieve the guidelines, FAQ,
privacy policy, forum, contact page, or API application page. Questions that depend on
them are listed as unknown. The maintainer can read them in a browser. The downloaded
pages were working copies outside the repository and are not committed. This record
holds only short quotations and summaries.

## Evidence

All items below were retrieved on 2026-12-01 UTC. "Terms" means the Terms of Use, and
quotations are from that page unless another source is named. "Not stated" means that I
did not find it in the pages listed above. It does not mean that the provider has no
such rule.

### Access path and approval

- The documented acquisition path is the REST API, version 1.0. It returns XML or JSON
  and is authenticated with an `x-api-key` header. The documentation describes
  applying for a key from a logged-in, registered account.
- The Terms refer to the key holder as "an approved licensee", and say: "Share the API
  Key and any other authentication details with any third party" is not allowed. All
  calls must carry the key issued to that licensee. For self-hosted GrooveMap, this
  means that a project key cannot be shipped to operators. Whether each operator may
  hold a key for the same application is not stated.
- No bulk download or data dump is documented. List results are paginated. The examples
  show 20 items per page; no guaranteed page size is stated.
- Website scraping is not an alternative path. See the retrieval clause under Method.
- The Terms bar using the API "in a product or service that competes with products or
  services offered by the Site." Competition is not defined.
- The provider may change, suspend, restrict, or discontinue the API, or revoke access,
  without notice. Changes to the Terms take effect when posted, and continued use is
  acceptance.
- The Terms include indemnification, a liability cap (the greater of USD 100 or the
  amount paid in the past twelve months), US arbitration, and a class-action waiver.
  These bind whoever accepts them. The notice and dispute addresses name Live Nation
  Entertainment, Inc.

### Commercial use, cost, and rate limits

- "You are permitted to use the API solely for non-commercial purposes". An application
  is commercial if its "primary purpose" is "to derive revenue". The documentation
  says the API is "only free for non-commercial projects" and directs commercial users
  to contact the provider. The separate license grant to view the site and its
  content is also limited to non-commercial purposes.
- The provider reserves "the right to implement a fee and payment terms for use of the
  API at any time."
- **Cost of a commercial arrangement: not stated.** No price, plan, or agreement text
  was found.
- **Numeric API rate limit and quota: not stated.** The Terms reserve "the right to
  limit the rate at which calls may be made to the API" and bar disproportionate load.
  Their three-second interval applies to "transactional pages" and "transactional
  servers". It is not an API quota and must not be read as one.

### Storage, update, and deletion

- The decisive clause is a license condition. The licensee agrees not to "Retain any copies of the Setlist.fm data,
  except for the purposes of retaining cached information for short periods. You must
  make direct server calls to the API for the Setlist.fm data and distribute the
  Setlist.fm data to end users on your website immediately upon receipt by your
  servers."
- **"Short periods" has no stated duration.** No exception is stated for databases,
  graphs, search indexes, embeddings, analytics, backups, research samples, or test
  fixtures.
- Setlists are wiki-edited. `id` stays the same across edits, and each version has a
  `versionId`. `GET /1.0/setlist/{setlistId}` returns the current version. The
  version-lookup endpoint is deprecated and "always returns Not Found (404)".
- Setlist search accepts `lastUpdated` and returns setlists updated on or after that
  time, including edits and reverts. This is a documented query, not a license to keep
  a synchronized copy.
- **Not stated:** a deletion or merge feed, tombstones, redirects for removed or merged
  records, the response for a deleted setlist, a refresh interval, a duty to propagate
  corrections or removals, and a purge duty after termination. The Terms end the
  license on non-compliance and say that a terminated user may no longer use the site
  or content. The absence of a written purge clause does not permit keeping data that
  could not be retained during the license.

### Redistribution and derived data

- The license is non-transferable and non-sublicensable. Its conditions bar
  "Reproduce, modify, display, publicly perform, distribute or create derivative works
  of the Site or the Content". The defined Content includes all API output and data.
  They also bar selling or sublicensing any portion of the site or API, and attempts
  to derive "underlying ideas or algorithms" of the Content.
- API data must be provided to users "on an as is basis". The distribution that the
  retention clause describes is immediate delivery to the licensee's own end users on
  its website. The attribution clause also mentions a client application.
- **No permission is stated** to redistribute through a public or third-party API, an
  MCP server, an export, a dataset, or a downstream operator's deployment.
- **No permission is stated** for normalized records, graph nodes or edges, identity
  links, aggregates, statistics, recommendations, embeddings, or machine learning. The
  pages read do not mention AI or machine learning. That silence is not permission
  under a limited license.

### Content classes

| Class | What the sources show | Boundary |
| --- | --- | --- |
| Event and setlist metadata (artist, date, venue, tour, sets, songs, free-text notes) | Returned by the documented setlist type | Non-commercial, short-period caching, immediate display, attribution. No catalog ingestion. |
| Venue and city metadata (venue ID and name, city, state, country, coordinates) | The documentation says most original city data came from GeoNames | The same API conditions apply to the API response. GeoNames data taken directly from GeoNames is a separate source with its own license, which this spike did not review. |
| Images, artwork, photographs, audio, video, page text, code | Listed in the defined Content. No image field appears in the JSON data types read. | No reuse right is stated beyond viewing the site non-commercially. Exclude. The Terms also refer to YouTube's terms where applicable. |
| User information | A `user` type (`userId`, `url`, and deprecated fields) and user, attended, and edited resources | "You may not store any Setlist.fm user data in any data repository which enables any third party access unless such third party access is disclosed in your privacy policy", linked from the application. The general retention clause still applies, so disclosure alone does not permit retention. Exclude all user endpoints and fields. |
| User-submitted content on the site | Submitters keep their rights and grant the provider a sublicensable license | That grant is to the provider, not to API users. It gives GrooveMap nothing. |
| Names, logos, and marks | Owned by the provider or its licensors | Use needs prior written permission. The required attribution text link does not grant logo use. |
| Derived data | No separate category | Treat as covered by the derivative-works, retention, and redistribution restrictions. |
| Service terms | API key, load, competition, availability, fees, liability, disputes | These bind use of the service independently of any right in a particular fact. |

This spike does not decide whether a bare fact, such as that a performance happened on
a date, is protected. GrooveMap would obtain it through a licensed service, so the
service conditions apply regardless. No open license such as CC0 or Creative Commons is
stated for any setlist.fm data.

### Attribution

When API data appears on a website or client application, the Terms require:

- attribution wherever the data is used;
- the attribution link that the API response contains (`url`; the setlist type says
  that you "have to link to" it wherever its data is used);
- no `nofollow` or other measure that stops search engines following or scoring it;
- a home-page link when the response has no attribution link, or when a
  search-engine-readable link is not possible, such as dynamic JavaScript requests;
- keeping each link the API provides, and keeping proprietary notices.

The example form is a `Source:` link whose text names the setlist or concert setlists
"on setlist.fm". One general license condition bars linking to any site URL other than
the home page, while the API section requires the per-response deep link. A written
agreement should state that the API attribution rule controls. How attribution works
for non-HTML consumers, such as a JSON API or an MCP tool result, is not stated.

### Identity mapping

| Entity | Documented identifier | Mapping consequence |
| --- | --- | --- |
| Artist, including `cover` and `with` | `mbid`, described as definite for each artist; `tmid` deprecated | This is a provider-asserted MusicBrainz artist key. It would still need the evidence and conflict rules of [ADR 0009](../adr/0009-native-identity-and-provider-aliases.md). The sources do not say how it follows MusicBrainz merges. |
| Venue | Opaque setlist.fm `id` and an attribution `url`. **No venue MBID.** | The API gives no venue-to-MusicBrainz-place mapping. A name, city, or coordinate match is only a candidate. City coordinates are usually the city centre, not the venue. A venue can have no city. |
| City | `id` (a GeoNames-style geo ID, called `geoId` in the paths), country code, state code | Locates a city, not a venue. State codes are unique only with the country. The pages do not promise that every ID resolves in GeoNames. |
| Setlist | `id` and `versionId` | Identifies a provider record, not a verified real-world concert. |
| Tour | `name` only | A label. |
| Song | `name` only. **No song, work, or recording identifier.** | A performed-song label. |

MusicBrainz defines a "setlist.fm" URL relationship type for artists, places, and
events. This can give a mapping that comes from MusicBrainz rather than from
setlist.fm. The [provider licensing review](../research/provider-licensing.md) of
2026-10-24 records MusicBrainz core entities and relationships as CC0 and
supplementary data as separately licensed. This spike did not re-review that
classification, confirm which category these URL relationships fall in, measure their
coverage, or check whether GrooveMap's current MusicBrainz ingestion keeps them. A
stored link is not permission to fetch or copy the page it points to.

### Performed-song labels

A song entry has `name`, an optional `cover` artist ("The original Artist of this song,
if different to the performing artist"), an optional `with` guest artist, free-text
`info`, and a `tape` flag. The `tape` flag means the song "came from tape rather than
being performed live".

- A label is not a composition, a MusicBrainz work, or a recording. `cover` names an
  artist, not a work. No studio recording was necessarily performed.
- Entries with `tape: true` must not count as live performances.
- Name matching to a work or recording would be an inference with stated ambiguity,
  never an identity assertion. It is also unlicensed derived data under the current
  terms.
- **Unknown:** how medleys, snippets, jams, unnamed or untitled items, translations,
  and spelling variants are entered. These conventions are in the guidelines page,
  which was not retrieved.

### Event deduplication

No cross-artist event or concert identifier is documented. A setlist has one `artist`,
so a shared bill or festival would not arrive as one event with several performers.
`eventDate` is a `dd-MM-yyyy` date with no start time or time zone. `lastFmEventId` is
deprecated. Therefore:

- within setlist.fm, `id` identifies one record across edits, and `versionId`
  distinguishes its versions. Two versions are not two concerts;
- `(artist, date, venue)` is only a candidate key. It does not separate two
  performances on one day, and it can split one performance entered with different
  venues or dates;
- grouping setlists into a shared event would be an inference;
- uniqueness, duplicate handling, merged-record behavior, future or cancelled events,
  and completeness are **not stated**. An empty or partial set list is not evidence
  that nothing was performed.

No sample was taken, so duplicate rates, coverage, and accuracy are unmeasured.

## Verdict

**NO-GO** for ingesting setlist.fm into GrooveMap under the published terms. Each of
these is enough on its own:

1. **Storage:** only short-period caching is allowed, which rules out a catalog, graph,
   index, or accumulated history.
2. **Redistribution and derivation:** distribution and derivative works are barred
   apart from the narrow immediate, as-is, attributed display. No public-API or
   downstream right is stated.
3. **Commercial use:** the published API license is non-commercial only. GrooveMap's
   [dual licensing model](../adr/0003-agpl-commercial-licensing.md) allows for
   commercial use, which would need a separate arrangement.

Paying for, or being approved for, commercial use would not by itself clear items 1 and
2. A written agreement must grant them explicitly.

A non-commercial, non-retaining, live display with attribution is the only use the text
appears to contemplate. This spike does **not** approve it as a GrooveMap feature. It
still needs a maintainer to accept the Terms and obtain a key, and to resolve the
competition, self-hosting, and cache-duration questions below.

## Recommendation

1. Add no setlist.fm producer, schema, stored field, provider alias, fixture copied
   from provider data, or public endpoint. Do not scrape. A source repository under
   [ADR 0005](../adr/0005-source-owned-catalog-ingestion.md) is not warranted.
2. For `gm-design-qozh`: record measurement as blocked unless the maintainer first
   obtains authorized access. A reproducible stratified sample means keeping provider
   responses and deriving measurements from them. The published terms do not clearly
   permit either, even with a key. Ask for written research permission before
   sampling. Do not substitute website pages or invented data. Any coverage count from
   MusicBrainz's own setlist.fm relationships measures MusicBrainz links, not
   setlist.fm coverage.
3. For `gm-design-6b1k`: close ingestion as NO-GO. Reopen only with a written agreement
   that expressly covers, at least: the permitted commercial and non-commercial uses;
   persistent storage, backups, and retention length; normalization, identity links,
   graph edges, aggregates, and any recommendation or machine-learning use;
   redistribution through GrooveMap's API, MCP server, and self-hosted deployments;
   key issuance for operators; rate limits and bulk or delta acquisition; correction,
   deletion, merge, and termination duties; attribution outside HTML; the exclusion or
   handling of user data; the competing-product clause; price; and research sampling.
4. If a link out is wanted without setlist.fm access, assess it separately, using only
   URLs from MusicBrainz. That is a MusicBrainz data decision and imports no
   setlist.fm content.

### Open operator questions

These need a maintainer decision or an action this spike was not allowed to take. No
outreach is approved by this record.

| # | Question | Why it is open |
| --- | --- | --- |
| 1 | Should anyone contact setlist.fm for a written agreement, and who may commit GrooveMap to it? | Outreach and acceptance are maintainer decisions. |
| 2 | Is any intended GrooveMap use commercial under the "primary purpose" test, now or under commercial licensing? | A maintainer product decision; the provider may need to confirm it. |
| 3 | Would GrooveMap count as a competing product? | The term is undefined. |
| 4 | What are the price, numeric rate limit, daily quota, and higher-volume options? | Not stated in the pages read. Answers may require login or contact. |
| 5 | How long is a "short period" of caching, and may backups, logs, or research samples hold data? | Not stated. |
| 6 | May self-hosted operators each obtain a key to run GrooveMap code? | Not stated; key sharing is barred. |
| 7 | How are deletions, merges, duplicates, medleys, and special song entries handled? | Not stated in the API documentation. The guidelines, FAQ, and forum were not retrieved. |
| 8 | Do the privacy policy or API application form add conditions? | The Terms incorporate the privacy policy and other applicable rules. Neither page was read, and the form needs a login. |
| 9 | May research tooling retrieve provider legal and help pages, or must a person read them in a browser? | The retrieval clause is broad. See Method, including the two requests already made. |

Review the live Terms again before any later decision. They can change without notice.
