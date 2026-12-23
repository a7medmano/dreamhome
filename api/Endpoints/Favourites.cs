using DreamHome.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace DreamHome.Api.Endpoints;

public static class Favourites
{
    /// <summary>The browser's own id: 8-64 characters of letters, digits, dash or underscore.</summary>
    private static bool ValidClientId(string? clientId) =>
        clientId is { Length: >= 8 and <= 64 } && clientId.All(c => char.IsAsciiLetterOrDigit(c) || c is '-' or '_');

    public static void MapFavouriteEndpoints(this WebApplication app)
    {
        var g = app.MapGroup("/api/favourites").WithTags("Favourites");

        g.MapGet("", async (AppDbContext db, string clientId) =>
        {
            if (!ValidClientId(clientId)) return Results.BadRequest(new { error = "clientId must be 8-64 letters, digits, dashes or underscores" });
            var ids = await db.Favourites.AsNoTracking()
                .Where(f => f.ClientId == clientId).OrderBy(f => f.CreatedAt)
                .Select(f => f.ListingId).ToListAsync();
            var items = await db.Listings.AsNoTracking()
                .Where(l => ids.Contains(l.Id)).ToListAsync();
            var ordered = ids.Select(id => items.FirstOrDefault(l => l.Id == id)).Where(l => l is not null)
                .Select(l => ListingDto.From(l!)).ToList();
            return Results.Ok(new { ids, items = ordered });
        }).WithSummary("Saved listings for one browser");

        g.MapPost("", async (AppDbContext db, FavouriteRequest body) =>
        {
            if (!ValidClientId(body.ClientId)) return Results.BadRequest(new { error = "clientId must be 8-64 letters, digits, dashes or underscores" });
            if (!await db.Listings.AnyAsync(l => l.Id == body.ListingId)) return Results.NotFound(new { error = "listing not found" });
            var exists = await db.Favourites.AnyAsync(f => f.ClientId == body.ClientId && f.ListingId == body.ListingId);
            if (!exists)
            {
                db.Favourites.Add(new Favourite { ClientId = body.ClientId, ListingId = body.ListingId });
                await db.SaveChangesAsync();
            }
            return Results.Ok(new { saved = true, listingId = body.ListingId });
        }).WithSummary("Save a listing");

        g.MapDelete("/{listingId:int}", async (AppDbContext db, int listingId, string clientId) =>
        {
            if (!ValidClientId(clientId)) return Results.BadRequest(new { error = "clientId must be 8-64 letters, digits, dashes or underscores" });
            var row = await db.Favourites.FirstOrDefaultAsync(f => f.ClientId == clientId && f.ListingId == listingId);
            if (row is not null)
            {
                db.Favourites.Remove(row);
                await db.SaveChangesAsync();
            }
            return Results.Ok(new { saved = false, listingId });
        }).WithSummary("Remove a saved listing");

        g.MapDelete("", async (AppDbContext db, string clientId) =>
        {
            if (!ValidClientId(clientId)) return Results.BadRequest(new { error = "clientId must be 8-64 letters, digits, dashes or underscores" });
            var rows = await db.Favourites.Where(f => f.ClientId == clientId).ToListAsync();
            db.Favourites.RemoveRange(rows);
            await db.SaveChangesAsync();
            return Results.Ok(new { cleared = rows.Count });
        }).WithSummary("Clear the shortlist");
    }

    public record FavouriteRequest(string ClientId, int ListingId);
}
