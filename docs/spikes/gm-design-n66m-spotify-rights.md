# Spike: Spotify acquisition and reuse boundaries

Verdict: **NO-GO** for acquiring Spotify data into GrooveMap under the public developer
terms. This covers bulk mirroring, stored enrichment and identifier matching, and a
targeted live integration of the Web API into the current product. It does not decide
whether GrooveMap may show Spotify links that it gets from another source (see
[Open operator questions](#open-operator-questions)).  
Evidence date: 2026-11-30 US Pacific (2026-12-01 UTC). Every source below was retrieved
on that date.  
Spike: `gm-design-n66m` (epic `gm-design-gju5`)

This is an engineering reading of public terms, not legal advice.

## Question

Which official, supported paths could GrooveMap use to get Spotify data, and what may it
then store, show, derive and redistribute? In particular: does a targeted service
integration (Streaming links, catalog identifier matching, service-specific availability)
fit the current eligibility, endpoint, quota, storage, redistribution, attribution and
link-back rules, even though bulk catalog mirroring is not presumed?

## Method

- Read the public Developer Terms, Developer Policy, Compliance Tips, Design and Branding
  Guidelines, Widget Terms, Web API concept, changelog and reference pages, three
  developer blog posts, and the Spotify Terms of Use and User Guidelines.
- Compared them with GrooveMap's public contracts:
  [ADR 0009](../adr/0009-native-identity-and-provider-aliases.md),
  [ADR 0013](../adr/0013-pgvector-catalog-embeddings.md), the
  [repository catalog](../../catalog/repositories.json), and the earlier
  [provider licensing review](../research/provider-licensing.md).
- No account was created or used, no terms box was ticked, nothing was bought, no
  credential was used, no Spotify API endpoint was called, and no catalog or user data was
  collected. Nothing about coverage or live behaviour was measured.

### How the pages were retrieved, and two problems with it

Each page was requested by URL with `curl` from a script, then converted to text locally.
Links were followed by hand from the two sources the bead names. No page copy is committed.

1. **Automated access.** The
   [User Guidelines](https://www.spotify.com/us/legal/user-guidelines/), read near the end
   of this work, forbid "crawling" or "scraping" and "otherwise using any automated means
   (including bots, scrapers, and spiders), to view, access or collect information" in
   relation to the "Services" that reference them. The Spotify Terms of Use incorporate
   them, and the Developer Agreement incorporates those Terms. On a broad reading, the
   scripted requests were not permitted. Requests to Spotify stopped when this was read.
2. **A `robots.txt` exclusion.** The first batch requested the `get-audio-features`
   reference page before `developer.spotify.com/robots.txt` had been read. That file
   disallows it, as well as the other deprecated-endpoint pages. The copy was deleted
   unread, and nothing here rests on it. No other disallowed path was requested.

The same guidelines, and Developer Terms IV, forbid ingesting Spotify Content into a
machine-learning or AI model. "Spotify Content" is defined broadly as any information or
material made available by Spotify. An AI agent did this research and read these pages.
Whether that rule reaches public legal and documentation pages is
[an operator question](#open-operator-questions). A person should re-verify the quoted
clauses in a browser before anyone relies on this record.

## Evidence

### Sources

| Key | Source | Version or date shown |
| --- | --- | --- |
| T | [Developer Terms](https://developer.spotify.com/terms), including the Data Protection Appendix (App. A) | Version 10, effective 15 May 2025 |
| P | [Developer Policy](https://developer.spotify.com/policy) | Effective 15 May 2025 |
| C | [Compliance Tips](https://developer.spotify.com/compliance-tips) | Undated |
| D | [Design and Branding Guidelines](https://developer.spotify.com/documentation/design) | Undated |
| E | [Widget Terms of Use](https://developer.spotify.com/documentation/embeds/terms) | Version 2.0, effective 27 May 2014 |
| U | [Spotify Terms of Use, US](https://www.spotify.com/us/legal/end-user-agreement/) and [User Guidelines](https://www.spotify.com/us/legal/user-guidelines/) | Terms last updated 4 September 2026; no date found for the guidelines |
| W | [Web API overview](https://developer.spotify.com/documentation/web-api), [apps](https://developer.spotify.com/documentation/web-api/concepts/apps), [authorization](https://developer.spotify.com/documentation/web-api/concepts/authorization), [client credentials](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow), [API calls](https://developer.spotify.com/documentation/web-api/concepts/api-calls) | Undated |
| Q | [Quota modes](https://developer.spotify.com/documentation/web-api/concepts/quota-modes), [rate limits](https://developer.spotify.com/documentation/web-api/concepts/rate-limits) | Undated |
| B1 | [Changes to the Web API](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api) | 27 November 2024 |
| B2 | [Criteria for extended access](https://developer.spotify.com/blog/2025-04-15-updating-the-criteria-for-web-api-extended-access) | 15 April 2025 |
| B3 | [Developer access and platform security](https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security) | 6 February 2026, updated 9 March |
| CL | Changelogs for [February](https://developer.spotify.com/documentation/web-api/references/changes/february-2026), [March](https://developer.spotify.com/documentation/web-api/references/changes/march-2026), [May](https://developer.spotify.com/documentation/web-api/references/changes/may-2026) and [July 2026](https://developer.spotify.com/documentation/web-api/references/changes/july-2026), and the [migration guide](https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide) | 2026 |
| R | Reference pages: [search](https://developer.spotify.com/documentation/web-api/reference/search), [track](https://developer.spotify.com/documentation/web-api/reference/get-track), [album](https://developer.spotify.com/documentation/web-api/reference/get-an-album), [artist](https://developer.spotify.com/documentation/web-api/reference/get-an-artist), [oEmbed](https://developer.spotify.com/documentation/embeds/reference/oembed) | Undated |

Order of precedence: T governs where it conflicts with the other documents in the
Developer Agreement (T I). The agreement also includes the Spotify Terms of Use, the
Branding Guidelines and the Documentation. A written, signed "Separate Agreement" can
supersede it (T IX).

### Acceptance, licence and termination

- Using or otherwise accessing the "Spotify Platform" is deemed acceptance of the
  Developer Agreement, and the platform is defined to include developer documentation (T I,
  T II). W and D carry similar "by using ... you accept" lines.
- The licence is limited, non-exclusive, non-transferable, non-sublicensable and
  revocable. Anything not expressly authorized is not allowed (T I, T III).
- T III grants the right to develop and distribute applications that comply with the
  Branding Guidelines "(i) for private personal use; and (ii) on Approved Devices; and
  (iii) in accordance with the Developer Policy". P IV separately allows limited commercial
  use of non-streaming applications. **The two are not reconciled in the text we read**,
  and T has precedence.
- Licences end automatically, without notice, on any non-compliance. Spotify may also
  revoke keys, require deletion or end access at its discretion, and may suspend unused
  access or permissions after 90 days (T IX).
- Liability is capped at USD 500, the developer indemnifies Spotify, and disputes go to
  arbitration (T VIII, T X).

### Access paths and eligibility

No bulk download, data dump, metadata feed or replication service appeared in the pages
read. That is a statement about those pages, not proof that no partner feed exists.

| Path | What it requires | Fit for GrooveMap |
| --- | --- | --- |
| Web API, Development Mode | A Spotify account linked to a developer account. The app owner needs active Spotify Premium. Up to 5 allowlisted users. Up to 25 client IDs per account since July 2026, sharing one quota. A reduced endpoint set (W, Q, B3, CL) | B3 frames it as learning and personal projects "for non-commercial use by individual developers", and says it "should not be relied on as a foundation for building or scaling a business". Not a production path |
| Web API, extended quota mode | Applications from organizations only. Q lists a legally registered business, a launched and active service, at least 250k monthly active users, availability in key Spotify markets, commercial viability and adherence to terms. B2 reserves it for uses that advance Spotify's platform strategy. App review can take up to six weeks; approval is discretionary (T VI, P VII, Q) | We hold no evidence that GrooveMap meets these. See the operator questions |
| Embeds and oEmbed | Widget Terms (E). oEmbed takes one Spotify URL and returns embed HTML, a title and a thumbnail URL (R) | A display feature, not an acquisition path. E bans caching through a widget and databases beyond what the widget strictly needs |
| Separate Agreement | A signed written agreement (T IX) | Terms, price and availability are not published. Asking would be external outreach |

Authorization uses OAuth 2.0. The client credentials flow is server to server and cannot
reach user data (W).

### Endpoint and field availability

- Since 27 November 2024, new Web API uses cannot use Related Artists, Recommendations,
  Audio Features, Audio Analysis, Featured Playlists, Category Playlists, 30-second
  preview URLs in multi-get responses, or algorithmic and Spotify-owned editorial
  playlists. The exemption is for apps that already had extended access. This also hit
  development-mode apps with no pending extension request (B1). **GrooveMap should treat
  audio-feature, audio-analysis and recommendation data as unavailable.**
- The February 2026 Development Mode changes also remove the batch reads for tracks,
  albums, artists and other content types, artist top tracks, new releases, browse
  categories, available markets, and other users' profiles and playlists. Search `limit`
  drops to a maximum of 10, with a default of 5; the `offset` range is 0 to 1000 (CL, R).
- Removed fields in Development Mode include album `label` and `popularity`, track
  `popularity`, artist `popularity` and `followers`, and `available_markets` on tracks and
  albums. `external_ids` on tracks and albums was first removed, then restored in March
  2026 (CL).
- Extended quota apps are not affected by the February 2026 changes (migration guide).
- Reference pages mark `available_markets`, `popularity`, `preview_url`, album `label`,
  and album and artist `genres` as deprecated. The album page says the album `genres`
  array is always empty (R).
- Track and album references document `external_ids` with `isrc`, `ean` and `upc`. Search
  has an `isrc:` filter for tracks and a `upc:` filter for albums (R). This makes
  identifier lookup technically possible. It does not make storing the result permitted.
- Without a `market` parameter or a user's country, content is treated as unavailable
  (R). A client-credentials caller has no user country. With `available_markets` and the
  markets list gone in Development Mode, we infer that availability would have to be
  probed one market at a time. This was not tested.
- **Unresolved conflict.** B3's 9 March update says the endpoint changes were postponed for
  existing development-mode integrations. The migration guide and changelog pages still
  describe them as migrating on 9 March. B3 and the migration guide agree that client IDs
  created from 11 February get the new restrictions.

### Rate limits and quotas

- Rate limit: calls in a rolling 30-second window. **No number is published.** Extended
  quota mode gets a higher limit. A 429 normally carries `Retry-After`, and some endpoints
  have their own limits (Q).
- Development Mode also has quota buckets, counted per developer account since July 2026.
  **Bucket groupings and limits are not published** and may change. An exhausted quota
  returns 429 with reason `QUOTA_EXCEEDED` (Q, CL).
- Spotify may cap calls or content volume at its discretion without notice (T VI).
  "Excessive service calls that are not strictly required" are prohibited (T IV).

### Rights by data class

| Class | Store | Show | Redistribute or transfer | Other limits |
| --- | --- | --- | --- | --- |
| Catalog metadata, including names, IDs, ISRC and UPC from the API | Only "as strictly necessary to operate" the app; temporary performance cache; never indefinitely (T IV) | Unmodified, attributed and linked back; truncation is allowed (P II, D) | No sale; transfer to third parties only as the terms provide, such as to service processors (T IV, T V). Not "as a standalone service or product" (P II) | No analysis, no AI or ML ingestion, no derivative works |
| Cover art and artist images | Temporary cache of cover art only as strictly necessary (T IV) | Original form: no crop, overlay, blur, animation or added logo; resizing is allowed (T IV, D) | As for metadata | Attribution and link-back; no standalone offering |
| Audio previews and streams | No capture or permanent copies; offline downloads only for Premium subscribers (T IV) | Full streaming only to Premium subscribers; previews only to promote the content, in licensed territories, with a link (P IV, P V) | None | Previews are deprecated or restricted for new uses (R, B1) |
| User information (Spotify Personal Data) | Only while needed for that user and within consent (T V) | Back to that user; other purposes need explicit consent (T V) | Never sold; not made available for any consideration (T V, App. A §8) | GDPR duties as an independent controller (App. A). Out of scope here: this spike ingested none |
| Derived data | No right to create it was found | None | Aggregate, anonymous and derived data are expressly named in the ban on transfer to advertising and monetization tools (T IV) | P III bans analyzing Spotify Content "for any purpose", including derived metrics and benchmarking. T IV bans derivative works. Spotify keeps rights in derivative works (T III) |
| Service terms (platform, keys, quotas, marks) | Keys held securely, one per app (T VI) | Marks only under the Branding Guidelines (T III) | Keys and the platform may not be shared or sublicensed (T III, T VI) | Enforcement and termination as above |

The terms define Spotify Content as "any content, data, information or material" made
available by Spotify. We found no carve-out for Spotify IDs, URIs, URLs or factual
identifiers. Assume an ID mapping obtained through the API is Spotify Content.

### Clauses that conflict with GrooveMap's shape

GrooveMap is a catalog knowledge graph that combines providers, serves them through
`catalog-api`, exposes that API to AI assistants through `mcp-server`, and computes graph
analytics and embeddings.

| Clause | Conflict |
| --- | --- |
| No storing, aggregating or creating "compilations or databases of Spotify Content, other than as strictly necessary" (T IV) | A persistent catalog, or `provider_aliases` rows with validity history, is a retained compilation. The terms give no test showing that it is strictly necessary |
| "Do not create any product or service which is integrated with streams or content from another service" (P III) | GrooveMap's purpose is to join content from several services. Of all the clauses, this one reaches even a targeted live integration most directly |
| "Do not analyze the Spotify Content or the Spotify Service for any purpose" (P III) | Graph analytics, matching-quality measurement and coverage benchmarking |
| No use of Spotify Content to train, or otherwise ingestion into, an ML or AI model (T IV, P III) | Embeddings; MCP responses read by an AI assistant; model-assisted matching or review; AI agents handling samples |
| Metadata and art not offered "as a standalone service or product" (P II); no sale of Spotify Content (T V) | A public or paid catalog API that returns Spotify fields |
| No app that transfers data to another service, except a user's own personal data or playlist metadata (P III) | API consumers and exports that receive Spotify fields |
| No replicating a core Spotify experience; the product must add independent value (P III) | Catalog browsing and discovery would need review against this |
| No "commercial product offers" or news media (P III) | The wording is broad and undefined; its reach here is unknown |
| Spotify content never seated next to content from similar services; Spotify gets a dedicated row (D, "Browsing Spotify content") | Side-by-side provider comparisons. D applies that section where an app links a user's Spotify account and has a dedicated Spotify space. It also asks multi-provider platforms to treat Spotify fairly |

### Commercial use

- A streaming application may not sell itself, Spotify content or access, take payments,
  or sell advertising or sponsorship (P IV).
- A non-streaming application may sell advertising, sponsorships or promotions on the
  application, or sell access to it. These are the only commercial uses allowed (P IV).
- Selling Spotify Content or other Spotify data is prohibited (T V). C lists "repackaging
  data that you've gathered from the API and selling it to businesses" as disallowed.
- Business-targeted products are prohibited (P III). Feeding any Spotify data to ad
  networks or data brokers is prohibited (T IV).
- In practice, Development Mode is framed as non-commercial (B3), and the T III
  "private personal use" wording is unresolved. Commercial permission is therefore not
  established for GrooveMap.
- E: widgets may not use Spotify data with monetization toolsets. The Play Button "may not
  be used for commercial purposes", although pages with advertising may embed it.

### Update, retention and deletion duties

| Trigger | Duty |
| --- | --- |
| Ongoing | Reasonable efforts to show the newest data and delete older data; no indefinite storage (T IV). **No fixed refresh interval or maximum age is published.** Honour cache headers and use ETags (W) |
| Caching | Only temporary caching of metadata and cover art, as strictly necessary for performance (T IV) |
| User disconnects or objects | Stop requesting and delete that user's personal data (T V, P I). App. A §5 sets 5 days for linked accounts, including when Spotify asks |
| Spotify relays a user's rectification, erasure or restriction request | Comply (T V) |
| Suspected personal-data security incident | Email `security@spotify.com` within 24 hours (App. A §9) |
| Termination or discontinuance notice | Stop at once and delete all Spotify Content, including from servers (T IX) |
| Rejecting revised terms | Terminate, delete all Spotify Content and end all dependent products (T IX). Continued use accepts revisions |
| Enforcement | Spotify may require deletion (T IX). E has parallel deletion duties |

An integration would therefore need per-field Spotify provenance and a purge that also
reaches caches, backups, derived tables and anything already served. We did not find an
exception for backups.

Any application also needs industry-standard security, an end-user agreement with the T V
minimum terms (including Spotify as third-party beneficiary), and a privacy policy shown
before signup. Applications with third-party content need a notice-and-takedown process
(T V).

### Attribution and link-back

- Content shown must be attributed to Spotify with the Spotify Marks (P II). D says to use
  the full logo in partner integrations, with the icon only where there is not enough room;
  minimum sizes are 70 px for the logo and 21 px for the icon on screen. D is not fully
  consistent about icon-only use.
- Metadata, cover art, artist images and previews must link back to the matching artist,
  album, track or playlist on Spotify (P II, P V, R).
- D's link text, where the Spotify client exists: "OPEN SPOTIFY", "PLAY ON SPOTIFY" or
  "LISTEN ON SPOTIFY" when installed, and "GET SPOTIFY FREE" when not.
- Artwork corners are rounded 4 px on small and medium devices and 8 px on large ones (D).
- No implied endorsement or co-branding, no pairing the Spotify brand with another brand,
  no Spotify-like product name or logo (P II, P VI, D, T VII).

### Cost and approval

| Item | What is established |
| --- | --- |
| API fee | No per-call or licence fee was found. That is not a promise of free commercial use |
| Development Mode | Needs a paid Premium subscription for the app owner (B3, Q). Price varies and was not checked |
| Extended access | Discretionary application with the criteria above; no published fee or guaranteed timeline |
| Written approval or separate agreement | Required for some uses, such as the ringtone and core-experience exceptions (P III). Price and process for other waivers are not published |
| Compliance cost | Attribution, user agreement, privacy policy, purge and refresh machinery, security, incident reporting, and ongoing monitoring of changing endpoints and terms. Not estimated |

### Not established

- Numeric rate limits and quota bucket sizes.
- A maximum cache or retention age.
- How T III's "private personal use" fits P IV's commercial allowances.
- What "strictly necessary", "integrated with ... content from another service" and
  "commercial product offers" cover. Only Spotify can say.
- Whether existing development-mode integrations have received the endpoint changes.
- Live endpoint behaviour, field fill rates, identifier accuracy and market coverage.
- Terms for other countries. Only the US Terms of Use were read.
- The privacy policy and the pages the User Guidelines link to, such as the Platform Rules.
  They were not read.
- Developer posts after 6 February 2026. `/blog` returned 404, and the home page linked
  only to that post. The changelogs read run to July 2026; a later change could exist.

## Verdict

**NO-GO.**

| Path | Result | Deciding reasons |
| --- | --- | --- |
| Bulk catalog mirror | NO-GO | No bulk path found; storage and compilation ban; no indefinite retention; analysis, AI and standalone-service bans |
| Stored enrichment or identifier matching (ISRC or UPC lookup into `provider_aliases`) | NO-GO | Retained compilation; derived and analytic use; purge on termination; no production access path established |
| Targeted live Web API integration (links, availability) | NO-GO on current terms | Ban on integration with other services' content; Development Mode is not a production path; extended access eligibility not shown; AI and analysis bans reach MCP and graph features |
| Coverage or fit measurement against the Web API | Blocked | Needs terms acceptance, an account, Premium and credentials, which this research may not obtain. P III also bans analyzing Spotify Content, including benchmarking |
| Audio features, audio analysis, recommendations | NO-GO | Closed to new Web API uses (B1), and the AI and analysis bans apply |
| Streaming links sourced from elsewhere | Not decided | No platform call is involved, but trademark and linking questions remain |

The verdict changes only if Spotify grants written permission that covers combining
providers, retention, redistribution through GrooveMap's API, and the analytic and AI
uses, or if the public terms materially change. Passing app review alone would not grant
those rights.

## Recommendation

1. **Do not add Spotify as a data provider.** File no ingestion, loader, enrichment or
   schema work for it. Leave `spotify` out of the closed
   [identity vocabulary](../../taxonomy/identity/README.md).
2. **For `gm-design-ck64`:** record Web API coverage and fit measurement as blocked. Do not
   substitute scraping, third-party Spotify dumps or an invented sample. If the operator
   still wants a link-coverage number, a separate, clearly labelled measurement could
   count Spotify URL relationships already present in MusicBrainz core data (CC0, see the
   [licensing review](../research/provider-licensing.md)) without contacting Spotify. It
   would measure MusicBrainz's links, not Spotify's catalog, availability or correctness,
   and should wait for operator question 3.
3. **For `gm-design-ygrd`:** record a NO-GO ADR, with the re-opening conditions in the
   verdict.
4. **If Streaming links are still wanted,** evaluate them under the MusicBrainz or
   Wikidata provider work, from that source's own licensed data: a plain outbound link,
   with no Spotify metadata, art, API call, widget or logo, and keeping the source's
   provenance. A CC0 licence on the source does not settle Spotify's trademark or linking
   terms, so this stays gated on operator question 3.
5. **If a Spotify integration is ever reopened,** settle the written permission first.
   Then plan for isolated Spotify-provenance storage, exclusion from MCP responses,
   embeddings, analytics, exports and the public API, tested purge, attribution
   components, and a fresh dated review of terms and endpoints.
6. The Spotify row in the [licensing review](../research/provider-licensing.md) still
   describes a "constrained service integration". Read it with this narrower result: the
   public terms permit some applications, but no path was established for GrooveMap.

## Open operator questions

None of these can be answered without a decision, account activity, outreach or legal
advice. None was attempted.

1. **Research access.** The User Guidelines forbid automated access, one
   `robots.txt`-excluded page was requested (and deleted unread), reading documentation
   may be deemed acceptance of the Developer Agreement, and an AI agent read the pages.
   Do you accept this evidence, or should a person re-verify it in a browser? Should later
   provider research against Spotify, including `gm-design-ck64` and `gm-design-ygrd`,
   avoid scripted or AI-agent access to Spotify pages altogether? Recommended: yes, until
   this is cleared.
2. **Eligibility facts.** Is there a registered organization, a launched service, and any
   monthly-active-user figure near 250k? This research assumes none of it is shown.
3. **Third-party links.** May GrooveMap publish `open.spotify.com` links from MusicBrainz
   or Wikidata, and name Spotify in text next to other services? The User Guidelines list
   "linking to" Spotify's Services and content among uses that must be expressly permitted
   by the agreements or by law. This needs legal review.
4. **Outreach.** Do you ever want to ask Spotify for a separate agreement? The epic
   excludes external outreach, so this spike made none.
5. **Account owner.** Has anyone already accepted the Developer Terms for GrooveMap? This
   spike did not check any account.
