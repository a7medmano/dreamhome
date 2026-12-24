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

        // /health and /api/health are mapped by HealthEndpoints, which asks the database instead of
        // counting rows: a second handler on /api/health is an AmbiguousMatchException, not a merge.
    }
}
