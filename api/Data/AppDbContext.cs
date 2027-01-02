using Microsoft.EntityFrameworkCore;

namespace DreamHome.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public const string Schema = "dreamhome";

    public DbSet<Listing> Listings => Set<Listing>();
    public DbSet<Agent> Agents => Set<Agent>();
    public DbSet<Credit> Credits => Set<Credit>();
    public DbSet<Favourite> Favourites => Set<Favourite>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasDefaultSchema(Schema);

        b.Entity<Listing>(e =>
        {
            e.ToTable("listings");
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.City).HasMaxLength(80).IsRequired();
            e.Property(x => x.Area).HasMaxLength(120).IsRequired();
            e.Property(x => x.Purpose).HasMaxLength(8).IsRequired();
            e.Property(x => x.Type).HasMaxLength(40).IsRequired();
            e.Property(x => x.Description).HasMaxLength(2000);
            e.HasIndex(x => x.City);
            e.HasIndex(x => x.Purpose);
            e.HasIndex(x => x.Price);
            // Every filter row on the search page can filter by type, and the results query does.
            e.HasIndex(x => x.Type);
        });

        b.Entity<Agent>(e =>
        {
            e.ToTable("agents");
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(120).IsRequired();
        });

        b.Entity<Credit>(e =>
        {
            e.ToTable("credits");
            e.HasKey(x => x.Id);
            e.Property(x => x.File).HasMaxLength(40).IsRequired();
        });

        b.Entity<Favourite>(e =>
        {
            e.ToTable("favourites");
            e.HasKey(x => x.Id);
            e.Property(x => x.ClientId).HasMaxLength(64).IsRequired();
            e.HasIndex(x => new { x.ClientId, x.ListingId }).IsUnique();
        });
    }
}
