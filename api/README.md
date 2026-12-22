# DreamHome API

ASP.NET Core 11 minimal API backed by Entity Framework Core and PostgreSQL. The Angular app reads listing, agent, and photo-credit data from this service. Saved listings are stored by a browser-generated client ID.

## Endpoint groups

- `/api/listings`: search, filters, sorting, paging, details, and similar listings
- `/api/facets`: filter values and counts
- `/api/agents` and `/api/credits`: reference data
- `/api/favourites`: list, save, remove, and clear a browser's saved listings
- `/api/health`: service and row-count check

The listing search accepts keyword, purpose, type, city, area, price, beds, baths, size, year, furnishing, amenities, sorting, paging, and optional distance filters.

## Run locally

Requirements: .NET SDK 11 and a PostgreSQL database. Set `DATABASE_URL` to the local database connection string, then run from the repository root:

```bash
dotnet run --project api
```

The service creates its schema and loads the sample listings, agents, and photo credits on first start. Do not commit database credentials.
