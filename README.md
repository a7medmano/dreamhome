# DreamHome

A property search demo for Egypt: searchable listings, combined filters, sorting, saved listings,
comparison, a details page with a map, and a shortlist that survives a reload. The Angular app is
served with prerendered listing pages and reads everything from its own ASP.NET Core API.

**App:** <https://dreamhome-ng.vercel.app> · **API:** <https://dreamhome-api-s5fr.onrender.com>
(health at `/api/health`) · **Stack:** Angular 22 with SSR, .NET 11, PostgreSQL

<p>
  <img src="docs/screenshots/desktop.webp" alt="DreamHome search results on a desktop" width="68%" />
  <img src="docs/screenshots/mobile.webp" alt="DreamHome on a phone" width="22%" />
</p>

The catalogue is 60 clearly labelled sample listings, not a live property feed. Prices, sizes and agent
desks are demo data, and the listing photos are licensed images of Egyptian buildings with credits kept
in the app and in `api/Seed/credits.json`.

---

## What it does

- **Search and filters.** A query box plus combined filters for city, area, purpose (sale or rent),
  property type, bedrooms, bathrooms, price and amenities, all held in the URL so a filtered view can be
  shared or reloaded.
- **Sorting and paging.** Price, area, newest, with the result count the API actually returns.
- **Listing page.** Gallery, price, size, rooms, amenities, the agent desk, similar listings, and a map
  centred on the property.
- **Saved listings.** A shortlist stored per browser id, so it survives a reload without an account.
- **Compare.** Two or more saved listings side by side on the fields that decide a purchase.
- **Prerendered pages.** Public listing pages are rendered at build time, so the HTML arrives with
  content and the page still shows listings with JavaScript switched off.
- **Map and area search.** Leaflet over OpenStreetMap tiles, with Nominatim for area lookup and
  geocoding.

## Stack

**App**

- Angular 22.3 standalone components, signals, lazy routes
- Angular SSR (`@angular/ssr` with Express) for prerendering
- NgRx Signals 22 for the search state and the shortlist
- Tailwind CSS 4.3 utilities over Sass design tokens and component styles
- Leaflet 1.9 with OpenStreetMap tiles; Nominatim for geocoding
- TypeScript 6.0, RxJS 7.8, Vitest 5 for the unit test

**API** (`api/`)

- ASP.NET Core 11 minimal APIs, grouped by area
- EF Core 11 on PostgreSQL, in its own `dreamhome` schema
- Seed files for listings, agents and photo credits, applied on first start
- Deployed on Render's free plan, database on Neon

## Routes

| Path | Screen |
| --- | --- |
| `/` | Home page: hero search, featured listings, cities |
| `/properties` | Results with filters, sorting and paging |
| `/properties/:id` | One listing, prerendered |
| `/favourites` | Saved listings for this browser |
| `/compare` | The shortlist side by side |
| `/about` | What the demo is and where the data comes from |
| `**` | Not found |

## API

| Route | What it does |
| --- | --- |
| `GET /api/listings` | Search with filters, sorting and paging |
| `GET /api/listings/{id}` | One listing |
| `GET /api/listings/{id}/similar` | Similar listings |
| `GET /api/facets` | The filter values and their counts |
| `GET /api/agents` | Agent desks |
| `GET /api/credits` | Photo credits |
| `GET /api/favourites`, `POST`, `DELETE /api/favourites/{listingId}` | The shortlist for a browser id |
| `GET /api/health` | Liveness and storage |

The live API answers `/api/health` with `{"status":"ok","storage":"postgres","schema":"dreamhome"}`.

## Run it

Requirements: Node.js 22 with npm 10, the .NET 11 SDK, and a PostgreSQL database.

1. Set `DATABASE_URL` to a local PostgreSQL connection string, then start the API from the repository
   root:

   ```bash
   dotnet run --project api
   ```

2. Point `api.base` in `src/environments/api.ts` at the address the API printed, then install and start
   the app:

   ```bash
   npm ci
   npm start
   ```

The API creates its schema and seeds the demo listings, agents and credits on first start. No production
credentials are needed to build the frontend.

## Build and tests

```bash
npm run build                      # prerenders the public pages into dist/dreamhome/browser
npm test -- --watch=false          # Vitest, the search store
npm run e2e                        # prerender/routing check plus the image check
npm run e2e:visitor                # a scripted visitor walk
```

The unit spec is `src/app/core/search.store.spec.ts` with thirteen cases over filter merging, sorting and
paging. The end-to-end scripts use Puppeteer against a local static server (`e2e/serve.mjs`, port 4312)
and need Chrome installed. `e2e/ssr-routing.mjs` loads a listing page with JavaScript disabled to prove
the prerendered HTML carries the content and the filter URLs resolve, `e2e/images.mjs` checks that every
listing image loads, and `e2e/visitor.mjs` walks the site as a visitor would. `e2e/shots.mjs` captures
the screenshots above at three widths.

## Deploy

The app is a static build on Vercel: `dist/dreamhome/browser`, with one rewrite to `index.csr.html` for
the client router and a Content-Security-Policy that names the API host and the tile server. The API runs
on Render with `/api/health` as its health check; set `DATABASE_URL` and `CORS_ORIGINS` there.

## Layout

- `src/app`: routes, components, the search store, styles and environments
- `api/Endpoints`, `Data`, `Infrastructure`, `Seed`: the API and its demo data
- `e2e/`: the Puppeteer checks, the static server and the screenshot script
- `docs/screenshots/`: the captures used above

## License

No license file. The code is public to read; ask before reusing it.
