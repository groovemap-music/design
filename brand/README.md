# GrooveMap brand source

This directory owns the canonical editable GrooveMap brand. For repository ownership and contribution guidance, see the [repository README](../README.md). Use of the project name and logos is also subject to the separate [trademark-use policy](../TRADEMARKS.md); repository source is available under the [MIT License](../LICENSE).

`tokens.json`, `templates/`, `mark.mjs`, and `fonts/` are the sources; `assets/` contains the deterministic rendered outputs: SVG, PNG, and ICO images, a web app manifest, and CSS. Change sources once, run `just brand-render`, review the diff, and promote only generated files to `.github`, the Pages site, applications, or documentation.

![GrooveMap banner on the dark theme](assets/banner-dark.svg)

![GrooveMap banner on the light theme](assets/banner-light.svg)

![GrooveMap app icon](assets/app-icon-192.png) ![GrooveMap favicon](assets/favicon.svg)

The identity is the **Label web** mark on the **Brass** palette, with a lowercase `groovemap` wordmark set in Jura 300 with wide letter spacing, like the type on a record label. It replaces the Degrees mark and Lagoon palette (Design `7abe13a`), which had replaced the constellation-record mark and the Deep Space + Purple palette migrated from the monorepo's `scripts/generate_brand_assets.py`.

- [`mark.mjs`](mark.mjs) draws the mark in a 100-unit box: a record with a brass label. A two-level graph is printed on the label and branches out from the spindle hole, which is cut as a map pin, so the hole is the graph's hub. Favicons use a simplified variant without grooves and with three bold nodes on a larger label, so the graph still reads at 16 px.
- `color.brass` is the label in both themes and the dark-theme accent. `color.oxblood` is the light-theme accent: every darkened brass that reaches 4.5:1 on `lightBackground` falls within 15 CIEDE2000 of a light-theme Strata state. `color.vinyl` is the record on dark backgrounds; on light backgrounds the record is `lightText`.
- `type.tracking.wordmark` is the wordmark's letter spacing in em (0.12), and `type.weight.wordmark` is 300.
- `brand.wordmark` is the logo text. The product name in prose, titles, the manifest, and alt text remains `brand.displayName` (GrooveMap).

## Use the brand

`brand/assets/` can be copied as it is, with nothing to install or build. `SITE_ROOT` is the directory your site serves at `/`:

```sh
git clone https://github.com/groovemap-music/design.git
mkdir -p "$SITE_ROOT/brand"
cp -R design/brand/assets/. "$SITE_ROOT/brand/"
```

Without git, download the repository from GitHub as a ZIP file and copy the same folder. Keep the files under `/brand/`: `site.webmanifest` names its icons there, as `/brand/app-icon-192.png` and so on. Record the Design commit you copied (`git -C design rev-parse HEAD`) and the digests in [`assets.sha256`](assets.sha256), as the consumers under [Promotion provenance](#promotion-provenance) do. If you redistribute the files, pass on [`LICENSE`](../LICENSE), [`NOTICE`](../NOTICE), and [`TRADEMARKS.md`](../TRADEMARKS.md) with them.

Contributors can also run `just build`, which writes `dist/design/`: the same files under `brand/`, those three notices, and a `manifest.json` with each file's SHA-256 and size. `just install-check` fails unless `brand/assets/` and that `brand/` folder hold the same files with the same bytes.

Then link the files from each page's `<head>`. Link previews need an absolute URL, so replace `https://example.org` with your site's origin:

```html
<link rel="stylesheet" href="/brand/tokens.css">
<link rel="icon" href="/brand/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/brand/site.webmanifest">
<meta name="theme-color" content="#0e0d0b">
<meta property="og:image" content="https://example.org/brand/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

`tokens.css` defines every token as a `--groovemap-*` custom property on `:root`. Use the dark theme by default and the light theme where the reader asks for it:

```css
body { background: var(--groovemap-void); color: var(--groovemap-text); }
a { color: var(--groovemap-brass); }
.card { background: var(--groovemap-deep); border: 1px solid var(--groovemap-border); }
.card:hover { border-color: var(--groovemap-accent-brass-700); }
.note { background: var(--groovemap-accent-brass-tint); color: var(--groovemap-text); }
.caption { color: var(--groovemap-muted-text); }

@media (prefers-color-scheme: light) {
  body { background: var(--groovemap-light-background); color: var(--groovemap-light-text); }
  a { color: var(--groovemap-oxblood); }
  .card { background: var(--groovemap-light-background); border-color: var(--groovemap-light-muted-text); }
  .card:hover { border-color: var(--groovemap-accent-oxblood-700); }
  .note { background: var(--groovemap-accent-oxblood-tint); color: var(--groovemap-light-text); }
  .caption { color: var(--groovemap-light-muted-text); }
}
```

Text you set yourself in Jura loads the font from your own source, for example Google Fonts; see [Font licensing](#font-licensing). `scripts/brand-guide.test.mjs` follows this section from a scratch clone on every `just check`: it runs the commands with no toolchain on `PATH`, then proves that every path and size in the HTML, every icon in `site.webmanifest`, and every custom property in the CSS exist in the copied files.

## Assets

The twelve files that `brand/render.mjs` writes from the sources. Sizes are in pixels.

| File | Size | Use it for |
| --- | --- | --- |
| [`icon-dark.svg`](assets/icon-dark.svg) | 1024 × 1024 | The mark on the dark background, square and full-bleed: the logo on dark surfaces, and the source for square sizes this table does not list. |
| [`icon-light.svg`](assets/icon-light.svg) | 1024 × 1024 | The mark on the light background, square and full-bleed: the logo on light surfaces and on white paper. |
| [`avatar.svg`](assets/avatar.svg) | 512 × 512 | Profile pictures, with slightly rounded corners. Services that take only raster images, such as GitHub organization avatars, get `avatar.png`. |
| [`favicon.svg`](assets/favicon.svg) | 64 × 64 | The browser-tab icon (`<link rel="icon" type="image/svg+xml">`). It draws the small mark: no grooves and three bold nodes, so it still reads at 16 px. Older browsers get `favicon.ico`. |
| [`app-icon-192.svg`](assets/app-icon-192.svg) | 192 × 192 | The small vector icon in `site.webmanifest`, for an installed web app. |
| [`app-icon-512.svg`](assets/app-icon-512.svg) | 512 × 512 | The large vector icon in `site.webmanifest`, for an installed web app and its splash screen. |
| [`banner-dark.svg`](assets/banner-dark.svg) | 1600 × 400 | A page or README header on a dark background: mark, wordmark, and tagline. |
| [`banner-light.svg`](assets/banner-light.svg) | 1600 × 400 | The same header on a light background. |
| [`social-banner.svg`](assets/social-banner.svg) | 1500 × 375 | The dark banner at the 1500 px width that social-profile headers use. Services that take only raster images get `social-banner.png`. |
| [`og-image.svg`](assets/og-image.svg) | 1200 × 630 | The source of the link-preview card: mark, wordmark, the descriptor "music knowledge graph", and the domain. Link previews do not show SVG, so pages name `og-image.png`. |
| [`site.webmanifest`](assets/site.webmanifest) | — | The web app manifest: name, description, theme and background color, and the two app icons under `/brand/`, each as PNG and as SVG. The icons have no `purpose`, which means `any`: their rounded corners are transparent, so they are not `maskable`. |
| [`tokens.css`](assets/tokens.css) | — | Every token in `tokens.json` as a `--groovemap-*` CSS custom property; see [Tokens](#tokens). |

The three wide images differ in purpose: `banner-dark.svg` and `banner-light.svg` are headers you place in a page in either theme, `social-banner.svg` is the dark banner sized for a profile header, and `og-image.svg` is a card in the 1.91:1 shape link previews crop to, with the descriptor and domain in place of the tagline.

### Raster copies

Link previews, GitHub's social preview and avatars, iOS home screens, and older browsers do not take SVG. `brand/render.mjs` renders these seven files once, here, from the SVG outputs above with [resvg](https://github.com/linebender/resvg), pinned to an exact version in [`.mise.toml`](../.mise.toml) with its download checksum in [`mise.lock`](../mise.lock). Use them as they are; do not rasterize the SVGs again in a consumer, so that every surface shows the same reviewed pixels.

| File | Size | Rendered from | Use it for |
| --- | --- | --- | --- |
| [`og-image.png`](assets/og-image.png) | 1200 × 630 | `og-image.svg` | `og:image` and `twitter:image`, and a repository's social preview on GitHub. |
| [`social-banner.png`](assets/social-banner.png) | 1500 × 375 | `social-banner.svg` | Profile headers on services that take only raster images. |
| [`avatar.png`](assets/avatar.png) | 512 × 512 | `avatar.svg` | GitHub organization and account avatars, and other raster-only profile pictures. |
| [`app-icon-192.png`](assets/app-icon-192.png) | 192 × 192 | `app-icon-192.svg` | The small PNG icon in `site.webmanifest`, and stores that require PNG icons. |
| [`app-icon-512.png`](assets/app-icon-512.png) | 512 × 512 | `app-icon-512.svg` | The large PNG icon in `site.webmanifest`, and stores that require PNG icons. |
| [`apple-touch-icon.png`](assets/apple-touch-icon.png) | 180 × 180 | `icon-dark.svg` | `<link rel="apple-touch-icon">`. It is full-bleed, because iOS rounds the corners itself. |
| [`favicon.ico`](assets/favicon.ico) | 16, 32, and 48 square | `favicon.svg` | `<link rel="icon" href="/brand/favicon.ico">` for browsers and tools that do not take an SVG favicon. |

## Tokens

[`tokens.json`](tokens.json) holds six groups. `tokens.css` writes each color as `--groovemap-<name>`, with camelCase names in kebab case (`lightBackground` becomes `--groovemap-light-background`).

- `brand` holds the names and lines of text: `displayName` (GrooveMap, for prose, titles, the manifest, and alt text), `wordmark` (the logo text), `tagline`, `descriptor`, and `domain`. They are drawn into the images and are not CSS properties.
- `color` holds the palette. Dark theme: `void` (page background), `deep` (raised surfaces), `border`, `text`, `mutedText`, and `brass` (the accent). Light theme: `lightBackground`, `lightText`, `lightMutedText`, and `oxblood` (the accent). `vinyl` is the record on dark backgrounds.
- `type` holds the wordmark's font (`Jura`, vendored in `fonts/`), the weight each line of text is set in, and the wordmark's tracking.
- `accent` holds derived shades of each theme's accent, below.
- `entity` and `state` hold the Strata graph colors described under [Strata state tokens](#strata-state-tokens).

### Accent shades

Each theme's accent has two derived shades. Neither is a text color.

| Token | CSS custom property | Value | Theme | Use it for |
| --- | --- | --- | --- | --- |
| `accent.brass.700` | `--groovemap-accent-brass-700` | `#8a6f1f` | dark | Hover and pressed states, borders, focus rings, and other non-text marks. At least 3:1 against `void`. |
| `accent.brass.tint` | `--groovemap-accent-brass-tint` | `#3a2f12` | dark | A quiet fill behind body text, such as a callout. `text` on it is at least 4.5:1. |
| `accent.oxblood.700` | `--groovemap-accent-oxblood-700` | `#6b1027` | light | Hover and pressed states, borders, focus rings, and other non-text marks. At least 3:1 against `lightBackground`. |
| `accent.oxblood.tint` | `--groovemap-accent-oxblood-tint` | `#f3e3e6` | light | A quiet fill behind body text. `lightText` on it is at least 4.5:1. |

Set link and accent text in `brass` on dark and in `oxblood` on light. `just brand` fails if a shade loses its contrast.

## Logo use

- **Clear space.** Keep at least one sixth of the record's diameter clear on every side of the record, from the edge of the image and from the wordmark. Every asset keeps it; `scripts/brand-guide.test.mjs` measures it.
- **Minimum size.** Show the full mark at 64 px or larger. Below 64 px, use `favicon.svg` or `favicon.ico`, whose small mark reads down to 16 px; never show either mark smaller than 16 px. Show a banner at least 600 px wide, where its tagline is still 14 px tall.
- **Pick the theme by background.** Use the dark assets on dark backgrounds and `icon-light.svg` or `banner-light.svg` on light ones. Do not put the dark mark on a light background, or the reverse.
- **Do not** recolor the mark or the wordmark, or set them in `entity` or `state` colors. The label is always `brass`.
- **Do not** stretch, squash, rotate, crop, or outline the mark, or add shadows, glows, or gradients to it.
- **Do not** retype the wordmark. It is lowercase Jura 300, tracked 0.12 em, and drawn as outlines; use the assets instead of setting `groovemap` in a font.
- **Do not** set text in `brass` on a light background. It does not reach 4.5:1 there, which is why `oxblood` is the light accent.
- **Do not** rasterize the SVGs yourself. Use the [raster copies](#raster-copies).

Use of the name and logos is also subject to the [trademark-use policy](../TRADEMARKS.md).

## Reproduction

```sh
just brand-render
just brand
```

The renderer uses only pinned Node.js standard-library APIs. Text is never live SVG text: [`font.mjs`](font.mjs) reads the vendored variable font (cmap, glyf, gvar with IUP, and GPOS pair kerning), sets each string at its `type.weight`, and writes it as path data. The assets therefore render identically on GitHub, in link previews, and offline, and embed no font software. `scripts/brand-font.test.mjs` pins the reader's layout to HarfBuzz reference values. Given the same tracked inputs it produces byte-identical source assets. The PNG and ICO outputs come from the SVG outputs through the pinned resvg (run every recipe through `mise exec --`, or in a shell where mise is activated, so that it is on `PATH`). The renderer gives resvg no fonts: every SVG draws its text as outlines and the renderer refuses an SVG with live text, so the pixels cannot depend on a host's fonts.

`assets.sha256` fixes the reviewed <!-- brand-count:total -->19<!-- /brand-count -->-file output set: <!-- brand-count:source -->12<!-- /brand-count --> SVG, manifest, and CSS outputs and their <!-- brand-count:raster -->7<!-- /brand-count --> raster copies. `just brand` first renders in check mode and then verifies every output byte against that manifest. In check mode a raster passes when it decodes to exactly the pixels a fresh render shows, and it may hold nothing but those pixels; `just brand-render` rewrites a raster only when its pixels change.

## Strata state tokens

`tokens.json` also holds the color tokens of the Strata graph view ([ADR 0016](../docs/adr/0016-strata-graph-view.md), section 4). Color there is a state, so no state may be mistaken for the color of an entity type.

- `entity` holds the entity-type colors of today's Explore palette (artist green, category blue, genre yellow, label slate, release pink). They are recorded here so that collisions can be checked, and they are the same in both themes.
- `state` holds one object per vocabulary, and each token has a `light` and a `dark` value:
  - `collector` (concept A): `none`, `wanted`, `owned`, `wantedOwned`.
  - `lifecycle` (concept B): `absent`, `emerging`, `established`, `reviving`, `declining`, and `provisional`. `provisional` is the color of the treatment for the latest two years, whose counts are still growing. A renderer draws it as a dashed outline or hatch over the stage fill, so the cue is never color alone.
  - `fit` (concept C′): `affinity`, `novelty`, `bridge`, `redundancy`. These are the Fit components that can be drawn on the atlas.
  - `identity` (concept D): `notRecorded`, `discogsOnly`, `musicbrainzOnly`, `unresolved`, `split`, `linked`, `superseded`.

`just brand` proves, through [`scripts/brand-tokens.mjs`](../scripts/brand-tokens.mjs), that in each theme:

- every state has WCAG 2 contrast of at least 4.5:1 on each background it is drawn on: `void` and `deep` in the dark theme, and `lightBackground` in the light theme. A white card is lighter than `lightBackground`, so it passes too;
- every state is at least 15 CIEDE2000 from every entity-type color and from the brand brass and oxblood accents;
- states drawn in one view are at least 15 CIEDE2000 apart. C′ is drawn on B's atlas, so the `fit` and `lifecycle` states form one view.

The rendered `tokens.css` names them `--groovemap-entity-<type>` and `--groovemap-state-<vocabulary>-<state>-<light|dark>`. A consumer picks the value for its own theme mechanism. Neutral states (`none`, `absent`, `notRecorded`) are warm grays, so they stay apart from the slate label color.

## Promotion provenance

Public consumer source records in the organization profile, the Pages site, Graph Explorer, and
Operations Console each pin a Design commit and the SHA-256 of every asset they vendored. Those
records prove which reviewed Design bytes each consumer promoted; they do not authorize this
repository to modify a consumer. The consumers are not on one commit or one token set:

<!-- BEGIN consumer-pins: generated by scripts/brand-consumers.mjs from brand/consumers.json. Do not edit by hand. -->

Read from each consumer's `main` on 2026-12-16. Each consumer pins its own Design commit; they do not share one.

| Consumer | Source record | Pinned Design commit | Vendored `tokens.css` | Vendored assets that differ from current Design |
| --- | --- | --- | --- | --- |
| Organization profile | [`.github` `profile/assets/provenance.json`](https://github.com/groovemap-music/.github/blob/96b336e563274c59d0c5c249a0649bc96cfca1a8/profile/assets/provenance.json) | `41be7cb` | not vendored | none of 3 |
| Pages site | [`groovemap-music.github.io` `public/brand/provenance.json`](https://github.com/groovemap-music/groovemap-music.github.io/blob/f570c8dcdc95da45255dcac8f9d2ba012a0c413a/public/brand/provenance.json) | `41be7cb` | `beb1fa23` | `site.webmanifest`, `tokens.css` (2 of 8) |
| Graph Explorer | [`graph-explorer` `explore/static/brand/source.json`](https://github.com/groovemap-music/graph-explorer/blob/68621a943fbec535f321e609add9fa9377d31b0a/explore/static/brand/source.json) | `46763e4` | `92f0d76c` (current) | `site.webmanifest` (1 of 12) |
| Operations Console | [`operations-console` `dashboard/static/brand/source.json`](https://github.com/groovemap-music/operations-console/blob/f52e8abb1f828fe08365a751bbc9888b40ac8999/dashboard/static/brand/source.json) | `41be7cb` | `beb1fa23` | `site.webmanifest`, `tokens.css` (2 of 12) |

Token sets, oldest first. Each row is one `tokens.css`, identified by its SHA-256:

| `tokens.css` SHA-256 | Design commit | Date | Change | Vendored by |
| --- | --- | --- | --- | --- |
| `beb1fa2357e884cc702a0cf19176203de88f614f3ae10ce983699bea5353a92c` | `db157c9` | 2026-10-25 | Label web rebrand (merged in 41be7cb). Every color token that kept its name took a new value. Added three tokens: `--groovemap-brass`, `--groovemap-oxblood`, and `--groovemap-vinyl`. Removed two tokens: `--groovemap-lagoon` and `--groovemap-mint`. | Pages site, Operations Console |
| `92f0d76c8c5417a4bd0a5fe3f97a2d7085866946eebf86f7fc688b87b774aead` (current) | `f7bdc4b` | 2026-11-10 | Derived accent shades for brass on dark and oxblood on light (merged in 46763e4). Existing tokens are unchanged. Added four tokens: `--groovemap-accent-brass-700`, `--groovemap-accent-brass-tint`, `--groovemap-accent-oxblood-700`, and `--groovemap-accent-oxblood-tint`. | Graph Explorer |

Pages site and Operations Console vendor `tokens.css` `beb1fa23`, one token set behind the current one. They lack the four tokens `f7bdc4b` added: `--groovemap-accent-brass-700`, `--groovemap-accent-brass-tint`, `--groovemap-accent-oxblood-700`, and `--groovemap-accent-oxblood-tint`. Each catches up only through its own promotion review.

<!-- END consumer-pins -->

Private promotion systems pin reviewed Design revisions independently and keep their
operational configuration outside this public repository. A future source change must
regenerate the outputs, update `assets.sha256`, pass `just brand`, and be promoted through
each consumer's own review boundary. `just brand` fails while the current `tokens.css` is not the
latest token set in [`consumers.json`](consumers.json), or while the table above differs from that
record. Run `just brand-consumers` to record a new token set, or
`just brand-consumers --checkouts <directory> [--ref origin/main]` after fetching the consumer
checkouts, to re-read their pins; neither changes a consumer.

## Font licensing

[`fonts/Jura[wght].ttf`](fonts/) is Jura by Daniel Johnson and Cyreal (upstream `ossobuffo/jura`), copied unmodified from `google/fonts` `ofl/jura` at commit `6e4b84c976cadb3c49a40fd9a1c203e4f7fcf2da`. It is licensed under the SIL Open Font License 1.1, whose text is in [`fonts/OFL.txt`](fonts/OFL.txt); the font is not covered by the repository's MIT License. `just brand` verifies both files against their recorded SHA-256 digests.

The rendered assets contain glyph outlines, not font software. Applications that set UI text in Jura load it themselves, for example from Google Fonts, under the same license.

The source monorepo also contained Space Grotesk TTF files without an adjacent OFL or other font notice. Those binaries are intentionally **not** promoted here.
