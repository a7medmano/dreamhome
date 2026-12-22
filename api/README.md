# DreamHome API

ASP.NET Core + EF Core + PostgreSQL. The Angular app reads listings, agents, credits and the
saved shortlist from here instead of from `public/data/*.json`.

- Schema: `dreamhome` (a separate schema on the shared Render Postgres instance)
- Seed: 60 listings, 6 agents, 60 photo credits, loaded on first start
- Swagger UI: `/swagger`

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/listings` | search, filters, sort, paging |
| GET | `/api/listings/{id}` | one listing |
| GET | `/api/listings/{id}/similar` | close matches |
| GET | `/api/facets` | filter options (types, cities, amenities, years) |
| GET | `/api/agents` | listing desks |
| GET | `/api/credits` | photo credits |
| GET | `/api/favourites?clientId=` | shortlist for one browser |
| POST | `/api/favourites` | save a listing |
| DELETE | `/api/favourites/{listingId}?clientId=` | remove one |
| DELETE | `/api/favourites?clientId=` | clear the shortlist |
| GET | `/api/health` | status and row counts |

`/api/listings` query parameters: `q`, `purpose`, `type`, `city`, `area`, `min`, `max`, `beds`,
`baths`, `size`, `year`, `furn`, `am` (repeatable), `sort` (`new`/`pa`/`pd`/`sd`/`bd`), `page`,
`pageSize`, `lat`, `lng`, `radiusKm`.

## Run locally

```bash
export DATABASE_URL='postgres://user:pass@host/db'
dotnet run --project api
```

## Deploy

Docker (see `Dockerfile` at the repo root). Set `DATABASE_URL` from the Render Postgres instance.
