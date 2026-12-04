# DreamHome

Built: 2026

A property browsing front end for Egypt, built with Angular. Filters that combine, five sorts, pagination, a map view, a detail page per listing, saved listings and a three-way compare. English UI, dark theme with a violet accent.

**The listings are a labelled sample dataset, not a live feed.** 60 listings across Cairo, Giza, Alexandria, North Coast, Red Sea and South Sinai, with coordinates in real areas. Prices, sizes and agent desks are invented sample content and say so in the UI. The photos are free-licensed images of Egyptian buildings from Wikimedia Commons, credited on the About page; they illustrate a listing type, not the specific property.

## Live URL

No production URL is assigned yet; deployment is pending the owner's decision. A private preview build exists at https://dreamhome-preview-b923bca3.surge.sh (a static host, may be taken down).

## Stack

- Angular ^22.3.0 (standalone components, signals), TypeScript ~6.0.2, built with @angular/build
- HttpClient + RxJS ~7.8 for the JSON data files
- Hash routing, so the build runs from any static host or subpath
- Leaflet ^1.9.4 with OpenStreetMap tiles for maps
- Nominatim (OpenStreetMap) for live area search and reverse geocoding
- localStorage for saved listings and compare

## Run and build

Requires Node.js 20.19+ or 22 and npm 10 (built and tested on Node 22).

```bash
npm install
npm start          # dev server on http://localhost:4200
npm run build      # production build into dist/dreamhome/browser
```

The build uses `--base-href ./`, so every asset path is relative. Deploy the contents of `dist/dreamhome/browser` to the root of any static host, or to a subpath, without rebuilding.

## Deploy

Any static host works: Vercel, Netlify, Cloudflare Pages, GitHub Pages, S3, nginx. Because the app uses hash routing, no rewrite rules are needed for deep links. Two small extras:

- `index.html` can be copied to `200.html` for hosts that use that as a single-page fallback (surge.sh does).
- No environment variables, API keys or build secrets are required. All data is static JSON in `public/data/`.

## Project layout

```
src/app/core/api.ts       data loading (listings, agents, credits) + Nominatim calls
src/app/core/store.ts     saved + compare state in localStorage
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
