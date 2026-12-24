using DreamHome.Api.Data;
using DreamHome.Api.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace DreamHome.Api.Endpoints;

public static class Favourites
{
    // The id used to be whatever the browser sent, so anyone could read or write another visitor's
    // shortlist by guessing it. It is now the identity the API issued and signed in a cookie; the
    // clientId the old front end still sends is accepted and ignored.

    public static void MapFavouriteEndpoints(this WebApplication app)
    {
        var g = app.MapGroup("/api/favourites").WithTags("Favourites");

        g.MapGet("", async (AppDbContext db, HttpContext http) =>
        {
            var clientId = http.VisitorId();
            var ids = await db.Favourites.AsNoTracking()
                .Where(f => f.ClientId == clientId).OrderBy(f => f.CreatedAt)
                .Select(f => f.ListingId).ToListAsync();
            var items = await db.Listings.AsNoTracking()
                .Where(l => ids.Contains(l.Id)).ToListAsync();
            var ordered = ids.Select(id => items.FirstOrDefault(l => l.Id == id)).Where(l => l is not null)
                .Select(l => ListingDto.From(l!)).ToList();
            return Results.Ok(new { ids, items = ordered });
        }).WithSummary("Saved listings for one browser");

        g.MapPost("", async (AppDbContext db, FavouriteRequest body, HttpContext http) =>
        {
            var clientId = http.VisitorId();
            if (!await db.Listings.AnyAsync(l => l.Id == body.ListingId)) return Results.Problem(detail: "That listing does not exist.", statusCode: StatusCodes.Status404NotFound, title: "Not found");
            var exists = await db.Favourites.AnyAsync(f => f.ClientId == clientId && f.ListingId == body.ListingId);
            if (!exists)
            {
                db.Favourites.Add(new Favourite { ClientId = clientId, ListingId = body.ListingId });
                await db.SaveChangesAsync();
            }
            return Results.Ok(new { saved = true, listingId = body.ListingId });
        }).RequireRateLimiting("writes").WithSummary("Save a listing");

        g.MapDelete("/{listingId:int}", async (AppDbContext db, int listingId, HttpContext http) =>
        {
            var clientId = http.VisitorId();
            var row = await db.Favourites.FirstOrDefaultAsync(f => f.ClientId == clientId && f.ListingId == listingId);
            if (row is not null)
            {
                db.Favourites.Remove(row);
                await db.SaveChangesAsync();
            }
            return Results.Ok(new { saved = false, listingId });
        }).RequireRateLimiting("writes").WithSummary("Remove a saved listing");

        g.MapDelete("", async (AppDbContext db, HttpContext http) =>
        {
            var clientId = http.VisitorId();
            var rows = await db.Favourites.Where(f => f.ClientId == clientId).ToListAsync();
            db.Favourites.RemoveRange(rows);
            await db.SaveChangesAsync();
            return Results.Ok(new { cleared = rows.Count });
        }).RequireRateLimiting("writes").WithSummary("Clear the shortlist");
    }

    public record FavouriteRequest(string ClientId, int ListingId);
}
