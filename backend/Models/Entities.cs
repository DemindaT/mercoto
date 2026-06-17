using System.ComponentModel.DataAnnotations;

namespace Mercoto.Api.Models;

public enum AuthProvider
{
    Email = 0,
    Google = 1,
}

public enum BusinessRole
{
    Owner = 0,
    Manager = 1,
    Staff = 2,
}

public enum MembershipRequestStatus
{
    Pending = 0,
    Accepted = 1,
    Declined = 2,
}

public enum AppointmentStatus
{
    Booked = 0,
    Confirmed = 1,
    Arrived = 2,
    InProgress = 3,
    Completed = 4,
    Cancelled = 5,
    NoShow = 6,
}

public enum QuoteStatus
{
    Pending = 0,
    Sent = 1,
    Accepted = 2,
    Declined = 3,
    Closed = 4,
}

public enum ChatSenderType
{
    Business = 0,
    Client = 1,
}

public sealed class AppUser
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [MaxLength(256)]
    public required string Email { get; set; }

    [MaxLength(256)]
    public required string FullName { get; set; }

    [MaxLength(256)]
    public string? GoogleSubject { get; set; }

    [MaxLength(512)]
    public string? PasswordHash { get; set; }

    [MaxLength(256)]
    public string? PasswordResetTokenHash { get; set; }

    public DateTime? PasswordResetTokenExpiresAtUtc { get; set; }

    [MaxLength(1024)]
    public string? AvatarUrl { get; set; }

    public AuthProvider Provider { get; set; } = AuthProvider.Google;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<BusinessMembership> Memberships { get; set; } = [];
    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}

public sealed class RefreshToken
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public AppUser User { get; set; } = null!;

    [MaxLength(256)]
    public required string TokenHash { get; set; }

    public DateTime ExpiresAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? RevokedAtUtc { get; set; }
    public bool IsRevoked => RevokedAtUtc.HasValue;

    [MaxLength(128)]
    public string? CreatedByIp { get; set; }
}

public sealed class Business
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [MaxLength(200)]
    public required string Name { get; set; }

    [MaxLength(300)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(120)]
    public string City { get; set; } = string.Empty;

    [MaxLength(120)]
    public string District { get; set; } = string.Empty;

    [MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(1024)]
    public string? GoogleMapsUrl { get; set; }

    [MaxLength(300)]
    public string Website { get; set; } = string.Empty;

    /// <summary>Primary marketplace category id (e.g. "garage").</summary>
    [MaxLength(60)]
    public string PrimaryCategory { get; set; } = string.Empty;

    /// <summary>JSON array of related category ids.</summary>
    [MaxLength(500)]
    public string RelatedCategoriesJson { get; set; } = "[]";

    /// <summary>JSON array of service-center photo data URLs / links.</summary>
    public string PhotoUrlsJson { get; set; } = "[]";

    /// <summary>Brand logo used on quotes, invoices, and public profile.</summary>
    [MaxLength(2048)]
    public string? LogoUrl { get; set; }

    /// <summary>JSON array of weekly opening hours (day, isOpen, slots).</summary>
    public string OpeningHoursJson { get; set; } = "[]";

    /// <summary>Number of concurrent service bays for the planner.</summary>
    public int ServiceBayCount { get; set; } = 4;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<BusinessMembership> Members { get; set; } = [];
    public ICollection<BusinessServiceCategory> ServiceCategories { get; set; } = [];
    public ICollection<BusinessService> Services { get; set; } = [];
    public ICollection<BusinessClient> Clients { get; set; } = [];
    public ICollection<BusinessAppointment> Appointments { get; set; } = [];
    public ICollection<BusinessQuote> Quotes { get; set; } = [];
    public ICollection<BusinessChatThread> ChatThreads { get; set; } = [];
    public ICollection<BusinessNotification> Notifications { get; set; } = [];
}

public sealed class BusinessMembership
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    public Guid UserId { get; set; }
    public AppUser User { get; set; } = null!;

    public BusinessRole Role { get; set; } = BusinessRole.Staff;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public sealed class BusinessMembershipRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    public Guid UserId { get; set; }
    public AppUser User { get; set; } = null!;

    [MaxLength(500)]
    public string Message { get; set; } = string.Empty;

    public MembershipRequestStatus Status { get; set; } = MembershipRequestStatus.Pending;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? ReviewedAtUtc { get; set; }

    public Guid? ReviewedByUserId { get; set; }
    public AppUser? ReviewedByUser { get; set; }
}

public sealed class BusinessServiceCategory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    [MaxLength(100)]
    public required string Name { get; set; }

    [MaxLength(120)]
    public required string Slug { get; set; }

    public ICollection<BusinessService> Services { get; set; } = [];
}

public sealed class BusinessService
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    public Guid? CategoryId { get; set; }
    public BusinessServiceCategory? Category { get; set; }

    [MaxLength(160)]
    public required string Name { get; set; }

    public int DurationMin { get; set; }
    public decimal? PriceMin { get; set; }
    public decimal? PriceMax { get; set; }

    [MaxLength(2048)]
    public string? IncludesJson { get; set; }

    public ICollection<BusinessAppointment> Appointments { get; set; } = [];
}

public sealed class BusinessClient
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    [MaxLength(180)]
    public required string Name { get; set; }

    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(32)]
    public string Phone { get; set; } = string.Empty;

    public bool IsBlocked { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<ClientVehicle> Vehicles { get; set; } = [];
    public ICollection<BusinessAppointment> Appointments { get; set; } = [];
    public ICollection<BusinessQuote> Quotes { get; set; } = [];
}

public sealed class ClientVehicle
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ClientId { get; set; }
    public BusinessClient Client { get; set; } = null!;

    [MaxLength(100)]
    public string Make { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Model { get; set; } = string.Empty;

    [MaxLength(24)]
    public string Registration { get; set; } = string.Empty;
}

public sealed class BusinessAppointment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    public Guid? ClientId { get; set; }
    public BusinessClient? Client { get; set; }

    public Guid ServiceId { get; set; }
    public BusinessService Service { get; set; } = null!;

    public Guid? StaffUserId { get; set; }

    [MaxLength(160)]
    public string StaffName { get; set; } = string.Empty;

    [MaxLength(160)]
    public string VehicleLabel { get; set; } = string.Empty;

    public DateTime StartAtUtc { get; set; }
    public DateTime EndAtUtc { get; set; }
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Booked;

    [MaxLength(1000)]
    public string? Notes { get; set; }

    public decimal Price { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public sealed class BusinessQuote
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    public Guid? ClientId { get; set; }
    public BusinessClient? Client { get; set; }

    [MaxLength(300)]
    public string VehicleLabel { get; set; } = string.Empty;

    [MaxLength(1200)]
    public required string Description { get; set; }

    public QuoteStatus Status { get; set; } = QuoteStatus.Pending;
    public decimal? BidAmount { get; set; }
    public decimal? EstimateMin { get; set; }
    public decimal? EstimateMax { get; set; }

    /// <summary>JSON array of quote proof / damage photo URLs.</summary>
    public string PhotoUrlsJson { get; set; } = "[]";

    /// <summary>Serialized tax, discount, notes, and other digital-quote metadata.</summary>
    public string DigitalQuoteJson { get; set; } = string.Empty;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<BusinessQuoteLineItem> LineItems { get; set; } = [];
}

public sealed class BusinessQuoteLineItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid QuoteId { get; set; }
    public BusinessQuote Quote { get; set; } = null!;

    [MaxLength(240)]
    public required string Description { get; set; }

    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}

public sealed class BusinessChatThread
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    public Guid? ClientId { get; set; }
    public BusinessClient? Client { get; set; }

    /// <summary>Display name snapshot in case the client record is removed.</summary>
    [MaxLength(180)]
    public string ClientName { get; set; } = string.Empty;

    [MaxLength(160)]
    public string VehicleLabel { get; set; } = string.Empty;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<BusinessChatMessage> Messages { get; set; } = [];
}

public sealed class BusinessChatMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ThreadId { get; set; }
    public BusinessChatThread Thread { get; set; } = null!;

    public ChatSenderType Sender { get; set; } = ChatSenderType.Business;

    [MaxLength(4000)]
    public required string Text { get; set; }

    public bool IsReadByBusiness { get; set; }
    public DateTime SentAtUtc { get; set; } = DateTime.UtcNow;
}

public sealed class BusinessNotification
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BusinessId { get; set; }
    public Business Business { get; set; } = null!;

    [MaxLength(60)]
    public string Type { get; set; } = "general";

    [MaxLength(200)]
    public required string Title { get; set; }

    [MaxLength(1000)]
    public string Body { get; set; } = string.Empty;

    /// <summary>Optional in-app path to open when clicked (e.g. /business/dashboard/quotes).</summary>
    [MaxLength(300)]
    public string? LinkPath { get; set; }

    public bool IsRead { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Generic cloud media record for features that need flexible attachments
/// (triage proofs, vehicle damage photos, future modules).
/// </summary>
public sealed class MediaAttachment
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid? UserId { get; set; }
    public AppUser? User { get; set; }

    public Guid? BusinessId { get; set; }
    public Business? Business { get; set; }

    [MaxLength(40)]
    public string EntityType { get; set; } = string.Empty;

    public Guid EntityId { get; set; }

    [MaxLength(80)]
    public string FieldKey { get; set; } = string.Empty;

    [MaxLength(2048)]
    public string PublicUrl { get; set; } = string.Empty;

    [MaxLength(512)]
    public string StoragePath { get; set; } = string.Empty;

    [MaxLength(120)]
    public string Bucket { get; set; } = string.Empty;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
