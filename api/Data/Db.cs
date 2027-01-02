using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace DreamHome.Api.Data;

/// <summary>Creates the dreamhome schema, the tables and the seed data. Safe to run on every start.</summary>
public static class Db
{
    public static async Task EnsureAsync(IServiceProvider services, ILogger log)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await db.Database.ExecuteSqlRawAsync($"CREATE SCHEMA IF NOT EXISTS {AppDbContext.Schema}");

        // EnsureCreated skips a database that already holds other schemas (this instance also has
        // public, taskpro and novadash), so the tables are created from the model script instead.
        var tables = await db.Database
            .SqlQueryRaw<int>($"SELECT count(*)::int AS \"Value\" FROM information_schema.tables WHERE table_schema = '{AppDbContext.Schema}'")
            .FirstAsync();
        if (tables == 0)
        {
            var script = db.Database.GenerateCreateScript();
            var ddl = string.Join('\n', script.Split('\n').Where(l => !l.TrimStart().StartsWith("CREATE SCHEMA")));
            await db.Database.ExecuteSqlRawAsync(ddl);
            log.LogInformation("Created the {Schema} schema tables", AppDbContext.Schema);
        }
        else
        {
            // A schema that already exists never re-reads the create script, so an index added to
            // the model later has to be asked for by name. The name is the one EF puts in the
            // script, so a fresh database and an old one end up with the same single index.
            await db.Database.ExecuteSqlRawAsync(
                $"CREATE INDEX IF NOT EXISTS \"IX_listings_Type\" ON {AppDbContext.Schema}.listings (\"Type\")");
        }

        if (await db.Listings.AnyAsync()) return;

        var dir = Path.Combine(AppContext.BaseDirectory, "Seed");
        var opts = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

        var agents = JsonSerializer.Deserialize<List<SeedAgent>>(await File.ReadAllTextAsync(Path.Combine(dir, "agents.json")), opts) ?? [];
        var credits = JsonSerializer.Deserialize<List<SeedCredit>>(await File.ReadAllTextAsync(Path.Combine(dir, "credits.json")), opts) ?? [];
        var listings = JsonSerializer.Deserialize<List<SeedListing>>(await File.ReadAllTextAsync(Path.Combine(dir, "listings.json")), opts) ?? [];

        db.Agents.AddRange(agents.Select(a => new Agent { Id = a.Id, Name = a.Name, Role = a.Role, Languages = a.Languages }));
        db.Credits.AddRange(credits.Select((c, i) => new Credit { Id = i + 1, File = c.File, Title = c.Title, Artist = c.Artist, License = c.License, Url = c.Url }));
        db.Listings.AddRange(listings.Select(l => new Listing
        {
            Id = l.Id, Title = l.Title, City = l.City, Area = l.Area, Lat = l.Lat, Lng = l.Lng,
            Purpose = l.Purpose, Type = l.Type, Price = l.Price, Beds = l.Beds, Baths = l.Baths,
            Size = l.Size, Year = l.Year, Furnished = l.Furnished, Amenities = l.Amenities,
            Images = l.Images, AgentId = l.Agent, Description = l.Description,
            PhotoArtist = l.Photo?.Artist, PhotoLicense = l.Photo?.License,
            PhotoUrl = l.Photo?.Url, PhotoTitle = l.Photo?.Title,
        }));
        await db.SaveChangesAsync();
        log.LogInformation("Seeded {Listings} listings, {Agents} agents, {Credits} credits into {Schema}",
            listings.Count, agents.Count, credits.Count, AppDbContext.Schema);
    }

    private sealed record SeedAgent(int Id, string Name, string Role, List<string> Languages);
    private sealed record SeedCredit(string File, string Title, string Artist, string License, string Url);
    private sealed record SeedPhoto(string Artist, string License, string Url, string Title);
    private sealed record SeedListing(
        int Id, string Title, string City, string Area, double Lat, double Lng, string Purpose, string Type,
        int Price, int Beds, int Baths, int Size, int Year, bool Furnished, List<string> Amenities,
        List<string> Images, int Agent, string Description, SeedPhoto? Photo);
}
