namespace DreamHome.Api.Data;

/// <summary>The shape the Angular client already expects (see src/app/core/api.ts).</summary>
public record ListingDto(
    int Id, string Title, string City, string Area, double Lat, double Lng, string Purpose, string Type,
    int Price, int Beds, int Baths, int Size, int Year, bool Furnished, List<string> Amenities,
    List<string> Images, int Agent, string Description, PhotoDto? Photo)
{
    public static ListingDto From(Listing l) => new(
        l.Id, l.Title, l.City, l.Area, l.Lat, l.Lng, l.Purpose, l.Type, l.Price, l.Beds, l.Baths,
        l.Size, l.Year, l.Furnished, l.Amenities, l.Images, l.AgentId, l.Description,
        l.PhotoArtist is null ? null : new PhotoDto(l.PhotoArtist, l.PhotoLicense ?? "", l.PhotoUrl ?? "", l.PhotoTitle ?? ""));
}

public record PhotoDto(string Artist, string License, string Url, string Title);
