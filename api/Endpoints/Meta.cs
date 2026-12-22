using DreamHome.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace DreamHome.Api.Endpoints;

public static class Meta
{
    public static void MapMetaEndpoints(this WebApplication app)
    {
        var g = app.MapGroup("/api").WithTags("Reference data");

        g.MapGet("/agents", async (AppDbContext db) =>
            Results.Ok(await db.Agents.AsNoTracking().OrderBy(a => a.Id)
                .Select(a => new { a.Id, a.Name, a.Role, a.Languages }).ToListAsync()))
            .WithSummary("Listing desks");

        g.MapGet("/credits", async (AppDbContext db) =>
            Results.Ok(await db.Credits.AsNoTracking().OrderBy(c => c.Id)
                .Select(c => new { c.File, c.Title, c.Artist, c.License, c.Url }).ToListAsync()))
            .WithSummary("Photo credits");

        g.MapGet("/health", async (AppDbContext db) =>
        {
            var listings = await db.Listings.CountAsync();
            var favourites = await db.Favourites.CountAsync();
            return Results.Ok(new { status = "ok", schema = AppDbContext.Schema, listings, favourites });
        }).WithSummary("Health and row counts");
    }
}
