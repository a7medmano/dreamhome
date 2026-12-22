namespace DreamHome.Api.Data;

public class Agent
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
    public List<string> Languages { get; set; } = [];
}

public class Listing
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string City { get; set; } = "";
    public string Area { get; set; } = "";
    public double Lat { get; set; }
    public double Lng { get; set; }
    public string Purpose { get; set; } = "";
    public string Type { get; set; } = "";
    public int Price { get; set; }
    public int Beds { get; set; }
    public int Baths { get; set; }
    public int Size { get; set; }
    public int Year { get; set; }
    public bool Furnished { get; set; }
    public List<string> Amenities { get; set; } = [];
    public List<string> Images { get; set; } = [];
    public int AgentId { get; set; }
    public string Description { get; set; } = "";

    public string? PhotoArtist { get; set; }
    public string? PhotoLicense { get; set; }
    public string? PhotoUrl { get; set; }
    public string? PhotoTitle { get; set; }
}

public class Credit
{
    public int Id { get; set; }
    public string File { get; set; } = "";
    public string Title { get; set; } = "";
    public string Artist { get; set; } = "";
    public string License { get; set; } = "";
    public string Url { get; set; } = "";
}

/// <summary>A saved listing for one browser. The client keeps a random id in localStorage,
/// so a shortlist survives without an account.</summary>
public class Favourite
{
    public int Id { get; set; }
    public string ClientId { get; set; } = "";
    public int ListingId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
