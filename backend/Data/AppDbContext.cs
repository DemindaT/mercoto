using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Models;

namespace Mercoto.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Business> Businesses => Set<Business>();
    public DbSet<BusinessMembership> BusinessMemberships => Set<BusinessMembership>();
    public DbSet<BusinessMembershipRequest> BusinessMembershipRequests => Set<BusinessMembershipRequest>();
    public DbSet<BusinessServiceCategory> ServiceCategories => Set<BusinessServiceCategory>();
    public DbSet<BusinessService> Services => Set<BusinessService>();
    public DbSet<BusinessClient> Clients => Set<BusinessClient>();
    public DbSet<ClientVehicle> ClientVehicles => Set<ClientVehicle>();
    public DbSet<BusinessAppointment> Appointments => Set<BusinessAppointment>();
    public DbSet<BusinessQuote> Quotes => Set<BusinessQuote>();
    public DbSet<BusinessQuoteLineItem> QuoteLineItems => Set<BusinessQuoteLineItem>();
    public DbSet<BusinessChatThread> ChatThreads => Set<BusinessChatThread>();
    public DbSet<BusinessChatMessage> ChatMessages => Set<BusinessChatMessage>();
    public DbSet<BusinessNotification> Notifications => Set<BusinessNotification>();
    public DbSet<MediaAttachment> MediaAttachments => Set<MediaAttachment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>()
            .HasIndex(x => x.Email)
            .IsUnique();

        modelBuilder.Entity<AppUser>()
            .HasIndex(x => x.GoogleSubject);

        modelBuilder.Entity<RefreshToken>()
            .HasIndex(x => x.TokenHash)
            .IsUnique();

        modelBuilder.Entity<BusinessMembership>()
            .HasIndex(x => new { x.BusinessId, x.UserId })
            .IsUnique();

        modelBuilder.Entity<BusinessMembershipRequest>()
            .HasIndex(x => new { x.BusinessId, x.UserId, x.Status });

        modelBuilder.Entity<BusinessMembershipRequest>()
            .HasOne(x => x.ReviewedByUser)
            .WithMany()
            .HasForeignKey(x => x.ReviewedByUserId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<BusinessServiceCategory>()
            .HasIndex(x => new { x.BusinessId, x.Slug })
            .IsUnique();

        modelBuilder.Entity<BusinessClient>()
            .HasIndex(x => new { x.BusinessId, x.Email });

        modelBuilder.Entity<ClientVehicle>()
            .HasIndex(x => new { x.ClientId, x.Registration })
            .IsUnique();

        modelBuilder.Entity<BusinessQuoteLineItem>()
            .Property(x => x.Quantity)
            .HasPrecision(10, 2);

        modelBuilder.Entity<BusinessQuoteLineItem>()
            .Property(x => x.UnitPrice)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessQuote>()
            .Property(x => x.BidAmount)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessQuote>()
            .Property(x => x.EstimateMin)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessQuote>()
            .Property(x => x.EstimateMax)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessService>()
            .Property(x => x.PriceMin)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessService>()
            .Property(x => x.PriceMax)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessAppointment>()
            .Property(x => x.Price)
            .HasPrecision(18, 2);

        modelBuilder.Entity<BusinessChatThread>()
            .HasIndex(x => new { x.BusinessId, x.UpdatedAtUtc });

        modelBuilder.Entity<BusinessChatThread>()
            .HasOne(x => x.Client)
            .WithMany()
            .HasForeignKey(x => x.ClientId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<BusinessChatMessage>()
            .HasIndex(x => new { x.ThreadId, x.SentAtUtc });

        modelBuilder.Entity<BusinessNotification>()
            .HasIndex(x => new { x.BusinessId, x.CreatedAtUtc });

        modelBuilder.Entity<MediaAttachment>()
            .HasIndex(x => new { x.EntityType, x.EntityId, x.FieldKey });

        modelBuilder.Entity<MediaAttachment>()
            .HasIndex(x => x.PublicUrl);
    }
}
