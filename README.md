# DreamHome

Built: 2026

A property browsing front end for Egypt, built with Angular. Filters that combine, five sorts, pagination, a map view, a detail page per listing, saved listings and a three-way compare. English UI, dark navy theme with an amber accent.

**The listings are a labelled sample dataset, not a live feed.** 60 listings across Cairo, Giza, Alexandria, North Coast, Red Sea and South Sinai, with coordinates in real areas. Prices, sizes and agent desks are invented sample content and say so in the UI. The photos are free-licensed images of Egyptian buildings from Wikimedia Commons, credited on the About page; they illustrate a listing type, not the specific property.

## Live URL

https://dreamhome-ng.vercel.app/

## Screenshots

Live demo: https://dreamhome-ng.vercel.app/

<p>
  <img src="docs/screenshots/desktop.webp" alt="dreamhome on desktop" width="68%" />
  <img src="docs/screenshots/mobile.webp" alt="dreamhome on a phone" width="22%" />
</p>

## Stack

- Angular ^22.3.0 (standalone components, signals), TypeScript ~6.0.2, built with @angular/build
- NgRx Signal Store (`@ngrx/signals`) for search state: filters, sort, page, view, map centre, synced to the URL
- Angular prerendering (SSG) with `@angular/ssr`: every route is rendered to HTML at build time and hydrated in the browser
- Advanced filtering: keyword search, purpose, type, city, area, price range, beds, baths, size, "built in or after", furnished, and multi-select amenities that must all match
- Keyword search through the API, with the other filters and the sort running in the browser
- Image optimization: 480w and 980w WebP for every photo with `srcset`/`sizes`, explicit width and height, lazy loading, high priority hero
- **Tailwind CSS 4** utilities for every page, with **Sass** tokens: `src/styles/_tokens.scss` holds the palette, spacing, type and breakpoints as Sass variables and emits both the CSS custom properties and the Tailwind theme. No preflight, so nothing resets the design
- **ASP.NET Core 11 API** (`api/`) with EF Core and PostgreSQL: listings, search, facets, saved listings, Swagger at `/swagger`
- Path routing (real URLs such as `/properties/12`); old `#/` links redirect
- Leaflet ^1.9.4 with OpenStreetMap tiles, loaded lazily in the browser only
- Nominatim (OpenStreetMap) for live area search and reverse geocoding
- Saved listings live in PostgreSQL, keyed by a per-browser id; compare stays in localStorage

## Run, build and test

Requires Node.js 20.19+ or 22 and npm 10 (built and tested on Node 22).

```bash
npm install
npm start          # dev server on http://localhost:4200
npm run build      # prerendered static site in dist/dreamhome/browser (about 100 s, it renders 63 pages)
npm test           # unit tests (Vitest): filters, sorting, distance, URL sync, srcset
npm run serve:dist # serve the build on :4312 with the SPA fallback
npm run e2e        # browser checks against :4312 (needs Chrome, set CHROME=/path if not /usr/bin/google-chrome)
```

## Deploy

Static output, no server needed. Serve `dist/dreamhome/browser` from the root of a domain (base href is `/`).

- Prerendered pages are real files (`/properties/12/index.html`). Any other path, such as `/favourites`, `/compare` or a typo, must fall back to `index.csr.html`, which boots the app in the browser.
- `vercel.json` has that rewrite. On surge.sh copy `index.csr.html` to `200.html`. On Netlify add `/* /index.csr.html 200` to `_redirects`.
- Old hash links (`/#/properties/5`) are redirected to `/properties/5` by `main.ts`.
- No secrets are needed. The optional Algolia Search-only key is public by design (see below).

## Algolia search

Live. The keyword box queries an Algolia index (`1-dreamhome_listings`, 60 records) through Algolia's REST API with a Search-only key. Algolia handles typo tolerance and ranking, so "zamalek studo" finds "Studio in Zamalek". The other filters and the sort then run locally on the returned ids. If Algolia is unreachable or the settings are empty, the app falls back to its local keyword match, so search always works.

- Settings: `src/environments/algolia.ts` (`appId`, `searchKey`, `index`). The Search-only key is public by design and can only search. Never put an Admin or Write key in the repo.
- `scripts/algolia-records.json` holds the 60 records that were uploaded. Re-upload it in the Algolia dashboard (Index, Upload a File) if you change the listings.
- The Algolia account is on the free Build plan. The records are the same sample listings as the rest of the app.

## SSR notes

- It is prerendering, not a live server: the listings are baked into each page's HTML at build time, so the HTML carries real content without JavaScript, and the browser then hydrates it.
- Pages for saved and compare are client-rendered because they depend on localStorage.
- `getPrerenderParams` in `src/app/app.routes.server.ts` reads `public/data/listings.json` to create one page per listing. Adding a listing means rebuilding.
- The 450 ms artificial delay that shows loading skeletons is applied in the browser only.

## Project layout

```
src/app/core/api.ts       data loading (listings, agents, credits) + Nominatim calls
src/app/core/store.ts     saved + compare state in localStorage
src/app/core/search.store.ts  NgRx Signal Store: filters, sort, paging, URL sync (+ spec)
src/app/core/algolia.ts   optional Algolia keyword search, local fallback
e2e/                      puppeteer checks (SSR routing, images) and a tiny static server
scripts/                  Algolia records file
src/app/core/map.ts       Leaflet map wrapper, OSM tiles
src/app/pages/home.ts     landing page, search form
src/app/pages/properties.ts  filters, sorts, pagination, grid / split / map views
src/app/pages/detail.ts   listing page, photo, map, contact form, payment calculator
src/app/pages/lists.ts    saved listings and compare
src/app/pages/static.ts   About and 404
src/styles.scss           design tokens and shared styles
public/data/              listings.json, agents.json, credits.json
public/img/               60 listing photos, one per listing
```

## Replacing the sample data with a live feed

`core/api.ts` is the only place that knows where listings come from. Swap the `listings()` source for an API call and the rest of the app works off the same `Listing` interface.

The brief suggested Listingrail. Its free tier issues a key per account and its published portal list covers US, UK and Gulf portals rather than Egypt, so coverage could not be confirmed without signing up, and no invented "real" listings were shipped behind a key instead.

## Photo credits

Every photo is from Wikimedia Commons under the licence named on the About page, with the artist and a link to the file. `public/data/credits.json` holds the full list; if you swap photos, keep that file in step so the credits stay accurate.

## What is real vs demo

Real, talks to live services or real data:
- Map tiles: OpenStreetMap, loaded live.
- Area search and reverse geocoding: live requests to Nominatim (OpenStreetMap). Needs internet and is rate limited.
- Photos: real Wikimedia Commons photos of Egyptian buildings, with their artist and licence in `public/data/credits.json` and on the About page. They are not photos of the listed properties.
- Listing coordinates sit in real areas of Egypt.

Sample or generated:
- All 60 listings (titles, prices, sizes, years, amenities, descriptions) are generated sample data, not real properties.
- The six agent desks are samples; there are no real agents behind them.
- Price per m² and the payment calculator are computed from the sample data and labelled as derived.

Stored only in the browser:
- Saved listings and the compare selection (localStorage). Nothing is sent to a server.

Does nothing real:
- The contact form validates and shows a success message, but sends nothing.

## Data source

Local static JSON in `public/data/` loaded over HttpClient (with a short artificial delay to show loading states). There is no backend and no listings API.

## Tests

- Unit (`npm test`): 13 Vitest tests for filters, sorting, distance, the Signal Store paging and URL sync, and the srcset helper.
- Browser (`npm run serve:dist`, then `npm run e2e`): prerendered pages without JavaScript, deep links, legacy hash redirect, fallback routes, image candidates on every page, overflow at 390, 1440 and 2560 px, zero console errors, and a live Algolia typo query (`node e2e/algolia.mjs`).
