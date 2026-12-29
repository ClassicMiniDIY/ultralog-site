# CLAUDE.md

ultralog.co: the website for UltraLog (ClassicMiniDIY/UltraLog), the Rust/egui ECU log viewer.
Nuxt 4 + Vue 3 `<script setup>` + TypeScript strict, Bun, Tailwind CSS 4 via `@tailwindcss/vite`,
fully prerendered (`nuxt generate`) and served as a static-assets-only Cloudflare Worker.
Design doc: `docs/plans/2026-10-24-ultralog-site.md`. Deployment runbook: `docs/cloudflare-setup.md`.

```bash
bun install
bun run dev          # http://localhost:3000
bun run generate     # .output/public; set GITHUB_TOKEN to avoid the 60/h API limit
bun run typecheck
bun run screenshots  # after changing source/screenshots/*.png
bun run test         # Vitest
bun run sync:wiki    # refresh .wiki/ (dev and generate do this too)
```

## Design system

UI follows `design/` (the Night Drive handoff): `design/design-system/README.md` and
`5-website.md`, component previews in `design/design-system/components/`, renders in
`design/reference/`. **Never hard-code a colour.** Every colour is a token from
`design/tokens/tokens.css` (imported unchanged by `app/assets/css/main.css`); in TypeScript use
`design/tokens/tokens.ts`. Tailwind's default palette is cleared, so only token-backed utilities
(`bg-panel`, `text-ink-muted`, `border-line`, …) exist. The `ul-*` classes in
`app/assets/css/components.css` are ported from the handoff's `bundle.css`; keep their names.

## Load-bearing contracts

- **Theme composition.** `<html data-theme>` carries intensity (`stealth|night|ultra`) or `hc`;
  Color blind mode is `<body data-theme="cvd">`, layered over the intensity grounds, never with
  `hc`. The inline bootstrap scripts in `app/utils/theme.ts` set both before first paint; they and
  `useTheme` must agree on the storage keys. Do not set `data-theme` through `useHead`
  `htmlAttrs`/`bodyAttrs`: hydration would overwrite the stored choice.
- **Release data is fetched once per build** (`server/utils/github.ts`, module-level promise) and
  a failure fails the build on purpose. Pages read `/api/releases.json` through `useReleases(key, pick)`
  so each page's payload holds only what it renders.
- **Release notes** are cut at `## Installation` / `## What's Changed` before rendering (older
  bodies that open with `## Installation` fall back to the generated PR list). All Markdown from
  GitHub or the wiki goes through `createMarkdown`: raw HTML dropped, image alt text escaped, and
  links resolved against the source's GitHub URL and kept only if http(s)/mailto. Resolving also
  keeps relative links away from the prerender crawler, which would otherwise 404 and fail the
  build. Keep that true for anything rendered with `v-html`; `test/markdown.test.ts` covers it.
- **"Latest" is the highest stable semver** (`prepareReleases`), not the newest by date, so a 2.x
  backport published after 3.0.0 does not take over the hero and downloads.
- **API files end in `.json`** (`/api/releases.json`, `/api/ecus/<slug>.json`) so Cloudflare serves
  them as JSON; an extensionless static file gets no content type.
- **ECU pages** render the wiki's Supported-ECU-Formats section headed `## <wikiSection>`
  (optionally followed by ` - …` or ` / …`; `shared/utils/ecus.ts`). Renaming a heading in the wiki
  fails the CI build. Naming an `oecua` adapter the committed data does not contain throws
  unconditionally, in CI and locally: a missing key in a committed file is a repo bug that no
  retry fixes, and its symptom is a section that disappears rather than one that looks broken.
- **Channel tables come from committed data, not a live site.** `data/openecu/adapters.json`
  holds the 9 adapters the ECU pages need, trimmed to the fields they render, generated from the
  OpenECU spec corpus in `ClassicMiniDIY/UltraLog` (`spec/openecu/adapters/`) by
  `scripts/sync-adapters.ts`. **Regenerating is a manual step and is deliberately NOT part of
  `build`** — unlike `sync-wiki.ts`, which clones at build. The wiki is prose whose absence is
  obvious; a missing adapter makes the whole channel section vanish (the page's
  `v-if="data?.channels.length"`), which nobody notices. So this data is committed and the build
  fetches no adapter data. The build does still reach the network for the wiki clone and the
  GitHub releases list — this is narrower than "the build reads no network".
  - Refresh it with `bun run sync:adapters` (add `--ref <tag>` or `--from ../UltraLog`), then
    commit. It prints the channel-count change per adapter, so a regression is visible before you
    commit. The file records the ref it came from — a real HEAD sha, `-dirty` where the local tree
    was modified — plus a sha256 per spec for auditing against upstream by hand. Nothing reads
    those digests automatically.
  - **The generator validates its own output.** `scripts/` is in no tsconfig include, so
    `bun run typecheck` never sees it, and `server/utils/ecus.ts` casts the JSON. It therefore
    asserts every spec yields a non-empty id, name, version and vendor, and every channel a name.
    Upstream ran a zod schema over these files before serving them; that layer went with the site.
  - **The spec is snake_case (`source_names`).** Until 2026-11 this came from the `oecua.org`
    REST API, which served the same data camelCased (`sourceNames`). Reading YAML with the old
    mapping leaves every channel with an empty source-name list and no error — the generator
    does the conversion, so do not reintroduce a camelCase assumption.
  - History: the site used to fetch `oecua.org/api/adapters` at build with `failInCi: false`, so
    an outage would have shipped every ECU page with its channel table silently missing. The
    OpenECU Alliance was retired on 2026-11-22 and UltraLog owns the corpus.
- **Docs are the GitHub wiki**, cloned into `.wiki/` by `scripts/sync-wiki.ts` (the `dev`,
  `generate` and `build` scripts run it first; `WIKI_DIR=../UltraLog.wiki` previews a local
  checkout, including unpushed edits). `nuxt.config.ts` reads the clone for the prerender list,
  so the sync must run before nuxt. Wiki links are rewritten to `/docs/<page>` only when that page
  exists (`docsHref`); anything else resolves on github.com, so the crawler never sees a dead link.
  Nuxt Content is deliberately not used (design doc, Stack).
- **Docs search** (`docs/plans/2026-10-25-docs-search.md`): `/api/search-index.json` is built by
  splitting `renderWikiPage().html` at `<h2|h3 id="...">`, so it depends on the heading markup
  `server/utils/markdown.ts` writes; change one, check the other (`test/search.test.ts` covers the
  anchors). The browser fetches the index on first focus only. Snippets render as text segments,
  never `v-html`. `fold()` works one code point at a time so `search` and `snippet` agree.
- **Screenshots** come from the app's Night Drive theme (intensity 35) at a 1728×1020 pt window,
  saved as 1600×944 PNGs. They are committed WebP files in `public/screenshots/<name>-{760,1520}.webp`,
  generated from `source/screenshots/*.png`. `@nuxt/image` was dropped: its static output only
  covered the visible tab and named WebP files `.png`, which Cloudflare serves as `image/png`.
- **Mode band** renders every tab panel (inactive ones `hidden`) so no panel needs a fetch.
- **Hosting:** `ultralog.co` and `www.ultralog.co` are Worker custom domains in `wrangler.jsonc`
  (Cloudflare owns their DNS records and certificates; do not add A/AAAA/CNAME records for them).
  `www` 301s to the apex through a zone Single Redirect, which runs before the Worker. workers.dev
  is off. Zone: SSL Full (strict), Always Use HTTPS, minimum TLS 1.2. Runbook: `docs/cloudflare-setup.md`.
- **Cache headers and redirects** are asset files, not Worker code. `public/_headers` makes the
  content-hashed `/_nuxt/<file>` immutable and gives fixed-name images one day. Without it every
  asset is `max-age=0, must-revalidate` and each page view re-checks every script, font and image,
  which shows in the Worker metrics as a flood of 304s. `/_nuxt/:file` matches one segment so
  `/_nuxt/builds/*.json` (Nuxt's new-deploy check) stays revalidated; two rules that set the same
  header are joined with a comma, so rules must not overlap. `_redirects` is the prerendered
  `server/routes/_redirects.ts`: wiki-cased docs paths (`/docs/User-Guide`) 301 to the slugs, and
  `/apple-touch-icon-precomposed.png` serves the touch icon. Matching is case-sensitive (checked:
  no loop). `public/favicon.ico` exists because browsers and crawlers request it unasked
  (`bun scripts/favicon.ts` rebuilds it from the SVG). Trailing-slash 307s come from
  `html_handling` and cannot be changed to 301.
- **Download-click analytics** (`app/utils/track.ts`, `useDownloadClick`): every build link sends one
  `site_download_clicked` event to PostHog's capture API (`/i/v0/e/`, the app's project, key in
  `nuxt.config.ts` public runtime config; `POSTHOG_KEY=''` builds a site that sends nothing). No SDK,
  no cookie, no storage: a random id held in module memory per page load,
  `$process_person_profile: false`, and nothing at all under Do Not Track or Global Privacy Control.
  The body is `text/plain` so the request needs no CORS preflight, and `keepalive` so it survives the
  download starting; never `preventDefault` the link. The property set is pinned by
  `DOWNLOAD_EVENT_KEYS` and `test/track.test.ts`: a new key is a privacy decision, and the wiki's
  Privacy page must list it.
- **SEO head tags come from `usePageSeo`**: title, description, `og:title`/`og:description`/`og:url`
  and one `rel=canonical` per page, canonical = sitemap `<loc>` (no trailing slash except `/`).
  `error.vue` does not call it. Docs descriptions are the page's first paragraph
  (`descriptionFromHtml`); ECU descriptions are `ecuDescription` (under 160 characters, tested).
- `RELEASES_FIXTURE=<file>` builds from a saved API response (offline, or previewing a release
  that does not exist yet; the "New in 4.2" section only shows when the latest tag is 4.2 or later).
