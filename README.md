# DreamHome

DreamHome is a full-stack property search demo for Egypt. The Angular app provides searchable listings, combined filters, sorting, saved listings, comparison, property details, and a map. The site uses 60 clearly labelled sample listings, not a live property feed. Prices, sizes, and agent desks are demo data. Listing photos are licensed images of Egyptian buildings, with credits in the app.

## Live app

[Open DreamHome](https://dreamhome-ng.vercel.app/)

## Stack

- Angular 22 standalone components, TypeScript 6, RxJS, and NgRx Signal Store
- Tailwind CSS 4 utilities with Sass design tokens and component styles
- ASP.NET Core 11 minimal API, Entity Framework Core, and PostgreSQL
- Angular prerendering for public listing pages; saved listings are stored by browser ID
- Leaflet and OpenStreetMap tiles; Nominatim for area search and geocoding

## API overview

The API provides listing search, filters, sorting and paging; listing details and similar listings; filter facets; agent and photo-credit data; saved-listing operations; and a health check. Routes are grouped under `/api/listings`, `/api/facets`, `/api/agents`, `/api/credits`, `/api/favourites`, and `/api/health`.

## Run locally

Requirements: Node.js 22 with npm 10, .NET SDK 11, and a local PostgreSQL database.

1. Set `DATABASE_URL` to your local PostgreSQL connection string, then start the API from the repository root:

   ```bash
   dotnet run --project api
   ```

2. For the Angular app to use that local API, set `api.base` in `src/environments/api.ts` to the API's local listening address. Then install dependencies and start the app:

   ```bash
   npm ci
   npm start
   ```

The API seeds the demo listings, agents, and photo credits on first start. No production credentials are needed for the frontend build.

## Build and tests

```bash
npm run build
npm test -- --watch=false
npm run e2e
```

The end-to-end checks use a local static server and require Chrome. The build prerenders listing pages and writes the site under `dist/dreamhome/browser`.

## Data and project structure

- `src/` contains the Angular app, routes, stores, styles, and UI components.
- `api/` contains the ASP.NET Core API, data layer, endpoints, and seed files.
- `public/img/` contains listing images; `api/Seed/` contains the demo data.
- `docs/screenshots/` contains desktop and mobile screenshots.

The map tiles and location search use OpenStreetMap services. The listing records and agent desks are fictional demo data. Photo credits are maintained with the source data and shown in the app.
