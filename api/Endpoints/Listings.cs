using DreamHome.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace DreamHome.Api.Endpoints;

public static class Listings
{
    public const double DefaultRadiusKm = 30;

    public static void MapListingEndpoints(this WebApplication app)
    {
        var g = app.MapGroup("/api").WithTags("Listings");

        g.MapGet("/listings", async (AppDbContext db, HttpRequest req) =>
        {
            var q = db.Listings.AsNoTracking().AsQueryable();
            var p = req.Query;

            string? S(string k) => p.TryGetValue(k, out var v) && !string.IsNullOrWhiteSpace(v) ? v.ToString() : null;
            int? I(string k) => int.TryParse(S(k), out var v) ? v : null;
            double? D(string k) => double.TryParse(S(k), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var v) ? v : null;

            if (S("purpose") is { } purpose) q = q.Where(x => x.Purpose == purpose);
            if (S("type") is { } type) q = q.Where(x => x.Type == type);
            if (S("city") is { } city) q = q.Where(x => x.City == city);
            if (I("min") is { } min) q = q.Where(x => x.Price >= min);
            if (I("max") is { } max) q = q.Where(x => x.Price <= max);
            if (I("beds") is { } beds) q = q.Where(x => x.Beds >= beds);
            if (I("baths") is { } baths) q = q.Where(x => x.Baths >= baths);
            if (I("size") is { } size) q = q.Where(x => x.Size >= size);
            if (I("year") is { } year) q = q.Where(x => x.Year >= year);
            if (p.TryGetValue("furn", out var furn) && (furn == "1" || furn == "true")) q = q.Where(x => x.Furnished);

            foreach (var amenity in p["am"].Where(a => !string.IsNullOrWhiteSpace(a)))
                q = q.Where(x => x.Amenities.Contains(amenity!));

            if (S("q") is { } keyword)
            {
                foreach (var word in keyword.ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries))
                {
                    var w = word;
                    q = q.Where(x => x.Title.ToLower().Contains(w) || x.Area.ToLower().Contains(w)
                        || x.City.ToLower().Contains(w) || x.Type.ToLower().Contains(w)
                        || x.Amenities.Any(a => a.ToLower().Contains(w)));
                }
            }

            var items = await q.ToListAsync();

            if (S("area") is { } area)
            {
                var a = area.ToLowerInvariant();
                items = items.Where(x => $"{x.Area} {x.Title} {x.City}".ToLowerInvariant().Contains(a)).ToList();
            }

            if (D("lat") is { } lat && D("lng") is { } lng)
            {
                var radius = D("radiusKm") ?? DefaultRadiusKm;
                items = items.Where(x => DistanceKm(lat, lng, x.Lat, x.Lng) <= radius).ToList();
            }

            var sort = S("sort") ?? "new";
            items = sort switch
            {
                "pa" => items.OrderBy(x => x.Purpose == "sale" ? 0 : 1).ThenBy(x => x.Price).ToList(),
                "pd" => items.OrderBy(x => x.Purpose == "sale" ? 0 : 1).ThenByDescending(x => x.Price).ToList(),
                "sd" => items.OrderByDescending(x => x.Size).ToList(),
                "bd" => items.OrderByDescending(x => x.Beds).ToList(),
                _ => items.OrderByDescending(x => x.Year).ToList(),
            };

            // A nonsense page number gets an empty page, not page one. The cap keeps the offset
            // inside a long: 999999999 * 12 used to wrap past int.MaxValue and skip nothing.
            var page = Math.Clamp(I("page") ?? 1, 1, 100_000);
            var pageSize = Math.Clamp(I("pageSize") ?? 12, 1, 200);
            var total = items.Count;
            var skip = (long)(page - 1) * pageSize;
            var slice = skip >= total
                ? new List<ListingDto>()
                : items.Skip((int)skip).Take(pageSize).Select(ListingDto.From).ToList();

            return Results.Ok(new { total, page, pageSize, pages = (int)Math.Ceiling(total / (double)pageSize), items = slice });
        }).WithSummary("Listings with search, filters, sorting and paging");

        g.MapGet("/listings/{id:int}", async (AppDbContext db, int id) =>
        {
            var l = await db.Listings.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
            return l is null ? Results.NotFound() : Results.Ok(ListingDto.From(l));
        }).WithSummary("One listing");

        g.MapGet("/listings/{id:int}/similar", async (AppDbContext db, int id, int take = 4) =>
        {
            var p = await db.Listings.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
            if (p is null) return Results.NotFound();
            var all = await db.Listings.AsNoTracking().Where(x => x.Id != id && x.Purpose == p.Purpose).ToListAsync();
            var similar = all
                .OrderBy(x => (x.City == p.City ? 0 : 2) + (x.Type == p.Type ? 0 : 1) + Math.Abs(x.Price - p.Price) / (double)p.Price)
                .Take(Math.Clamp(take, 1, 12))
                .Select(ListingDto.From);
            return Results.Ok(similar);
        }).WithSummary("Listings close to this one");

        g.MapGet("/facets", async (AppDbContext db) =>
        {
            var rows = await db.Listings.AsNoTracking()
                .Select(x => new { x.Type, x.City, x.Amenities, x.Year })
                .ToListAsync();
            var years = rows.Select(x => x.Year).DefaultIfEmpty(0).Where(y => y > 0).ToList();
            var from = years.Count == 0 ? 0 : (int)(Math.Floor(years.Min() / 5.0) * 5);
            var to = years.Count == 0 ? 0 : years.Max();
            var buckets = new List<int>();
            for (var y = from; y <= to; y += 5) buckets.Add(y);

            return Results.Ok(new
            {
                types = rows.Select(x => x.Type).Distinct().OrderBy(x => x).ToList(),
                cities = rows.Select(x => x.City).Distinct().OrderBy(x => x).ToList(),
                amenities = rows.SelectMany(x => x.Amenities).Distinct().OrderBy(x => x).ToList(),
                years = buckets,
                total = rows.Count,
            });
        }).WithSummary("Filter options and counts");
    }

    public static double DistanceKm(double lat1, double lng1, double lat2, double lng2)
    {
        const double r = Math.PI / 180;
        var x = (lng2 - lng1) * r * Math.Cos(((lat1 + lat2) / 2) * r);
        var y = (lat2 - lat1) * r;
        return 6371 * Math.Sqrt(x * x + y * y);
    }
}
