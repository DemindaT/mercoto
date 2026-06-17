using System.ComponentModel.DataAnnotations;

namespace Mercoto.Api.Models;

public sealed class BusinessDashboardOverviewDto
{
    public int ServicesCount { get; set; }
    public int ClientsCount { get; set; }
    public int UpcomingAppointments { get; set; }
    public int PendingQuotes { get; set; }
    public decimal ThisMonthRevenue { get; set; }
}

public sealed class ServiceCategoryDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
}

public sealed class ServiceDto
{
    public Guid Id { get; set; }
    public Guid? CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int DurationMin { get; set; }
    public decimal? PriceMin { get; set; }
    public decimal? PriceMax { get; set; }
    public List<string> Includes { get; set; } = [];
}

public sealed class UpsertServiceRequest
{
    [Required]
    [MaxLength(160)]
    public string Name { get; set; } = string.Empty;

    public Guid? CategoryId { get; set; }

    [Range(5, 960)]
    public int DurationMin { get; set; }

    [Range(0, 100000000)]
    public decimal? PriceMin { get; set; }

    [Range(0, 100000000)]
    public decimal? PriceMax { get; set; }

    public List<string> Includes { get; set; } = [];
}

public sealed class CreateCategoryRequest
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
}

public sealed class ClientVehicleDto
{
    public Guid Id { get; set; }
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string Registration { get; set; } = string.Empty;
}

public sealed class ClientDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public bool IsBlocked { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public List<ClientVehicleDto> Vehicles { get; set; } = [];
}

public sealed class UpsertClientRequest
{
    [Required]
    [MaxLength(180)]
    public string Name { get; set; } = string.Empty;

    [EmailAddress]
    [MaxLength(256)]
    public string? Email { get; set; }

    [MaxLength(32)]
    public string? Phone { get; set; }

    public List<UpsertClientVehicleRequest> Vehicles { get; set; } = [];
}

public sealed class UpsertClientVehicleRequest
{
    [MaxLength(100)]
    public string Make { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Model { get; set; } = string.Empty;

    [MaxLength(24)]
    public string Registration { get; set; } = string.Empty;
}

public sealed class AppointmentDto
{
    public Guid Id { get; set; }
    public Guid? ClientId { get; set; }
    public string? ClientName { get; set; }
    public Guid ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public string StaffName { get; set; } = string.Empty;
    public string VehicleLabel { get; set; } = string.Empty;
    public DateTime StartAtUtc { get; set; }
    public DateTime EndAtUtc { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public decimal Price { get; set; }
}

public sealed class UpsertAppointmentRequest
{
    public Guid? ClientId { get; set; }

    [Required]
    public Guid ServiceId { get; set; }

    public Guid? StaffUserId { get; set; }

    [MaxLength(160)]
    public string StaffName { get; set; } = string.Empty;

    [MaxLength(160)]
    public string VehicleLabel { get; set; } = string.Empty;

    public DateTime StartAtUtc { get; set; }
    public DateTime EndAtUtc { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }

    [Range(0, 100000000)]
    public decimal Price { get; set; }
}

public sealed class UpdateAppointmentStatusRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;
}

public sealed class QuoteLineItemDto
{
    public Guid Id { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}

public sealed class QuoteDigitalDetailsDto
{
    [MaxLength(40)]
    public string? JobType { get; set; }

    public decimal Subtotal { get; set; }
    public decimal Tax { get; set; }
    public decimal? TaxRate { get; set; }
    public decimal DiscountAmount { get; set; }

    [MaxLength(10)]
    public string? DiscountType { get; set; }

    public decimal? DiscountValue { get; set; }

    [MaxLength(2000)]
    public string? InvoiceNotes { get; set; }

    public decimal GrandTotal { get; set; }
    public DateTime? SentAtUtc { get; set; }
    public DateTime? ValidUntilUtc { get; set; }

    [MaxLength(2048)]
    public string? BusinessLogoUrl { get; set; }

    [MaxLength(300)]
    public string? BusinessAddress { get; set; }

    [MaxLength(120)]
    public string? BusinessCity { get; set; }

    [MaxLength(120)]
    public string? BusinessDistrict { get; set; }

    [MaxLength(30)]
    public string? BusinessPhone { get; set; }

    [MaxLength(300)]
    public string? BusinessWebsite { get; set; }
}

public sealed class QuoteDto
{
    public Guid Id { get; set; }
    public Guid? ClientId { get; set; }
    public string? ClientName { get; set; }
    public string VehicleLabel { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal? BidAmount { get; set; }
    public decimal? EstimateMin { get; set; }
    public decimal? EstimateMax { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
    public List<string> PhotoUrls { get; set; } = [];
    public List<QuoteLineItemDto> LineItems { get; set; } = [];
    public QuoteDigitalDetailsDto? DigitalQuote { get; set; }
}

public sealed class UpsertQuoteRequest
{
    public Guid? ClientId { get; set; }

    [MaxLength(300)]
    public string VehicleLabel { get; set; } = string.Empty;

    [Required]
    [MaxLength(1200)]
    public string Description { get; set; } = string.Empty;

    [Range(0, 100000000)]
    public decimal? BidAmount { get; set; }

    [Range(0, 100000000)]
    public decimal? EstimateMin { get; set; }

    [Range(0, 100000000)]
    public decimal? EstimateMax { get; set; }

    public List<string> PhotoUrls { get; set; } = [];

    public List<UpsertQuoteLineItemRequest> LineItems { get; set; } = [];

    /// <summary>When true, quote is created already in Sent status (business-authored quotes).</summary>
    public bool MarkAsSent { get; set; }

    /// <summary>When false, skips the partner inbox notification (business-authored quotes).</summary>
    public bool NotifyInbox { get; set; } = true;

    public QuoteDigitalDetailsDto? DigitalQuote { get; set; }
}

public sealed class PublicQuoteDto
{
    public Guid Id { get; set; }
    public string BusinessName { get; set; } = string.Empty;
    public string? BusinessLogoUrl { get; set; }
    public string BusinessAddress { get; set; } = string.Empty;
    public string BusinessCity { get; set; } = string.Empty;
    public string BusinessDistrict { get; set; } = string.Empty;
    public string BusinessPhone { get; set; } = string.Empty;
    public string BusinessWebsite { get; set; } = string.Empty;
    public string? ClientName { get; set; }
    public string VehicleLabel { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal? BidAmount { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
    public List<QuoteLineItemDto> LineItems { get; set; } = [];
    public QuoteDigitalDetailsDto? DigitalQuote { get; set; }
}

public sealed class SubmitConsumerQuoteRequest
{
    [Required]
    public Guid BusinessId { get; set; }

    [MaxLength(300)]
    public string VehicleLabel { get; set; } = string.Empty;

    [Required]
    [MaxLength(1200)]
    public string Description { get; set; } = string.Empty;

    public List<string> PhotoUrls { get; set; } = [];
}

public sealed class UpsertQuoteLineItemRequest
{
    [Required]
    [MaxLength(240)]
    public string Description { get; set; } = string.Empty;

    [Range(0.01, 1000000)]
    public decimal Quantity { get; set; } = 1;

    [Range(0, 100000000)]
    public decimal UnitPrice { get; set; }
}

public sealed class UpdateQuoteStatusRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;
}

public sealed class SalesReportPointDto
{
    public string Date { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
    public int CompletedAppointments { get; set; }
}

public sealed class AppointmentReportDto
{
    public int Total { get; set; }
    public int Upcoming { get; set; }
    public int InProgress { get; set; }
    public int Completed { get; set; }
    public int Cancelled { get; set; }
    public int NoShow { get; set; }
}

public sealed class ChatMessageDto
{
    public Guid Id { get; set; }
    public string Sender { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public DateTime SentAtUtc { get; set; }
}

public sealed class ChatThreadDto
{
    public Guid Id { get; set; }
    public Guid? ClientId { get; set; }
    public string ClientName { get; set; } = string.Empty;
    public string ClientEmail { get; set; } = string.Empty;
    public string VehicleLabel { get; set; } = string.Empty;
    public string LastMessage { get; set; } = string.Empty;
    public DateTime UpdatedAtUtc { get; set; }
    public int Unread { get; set; }
    public List<ChatMessageDto> Messages { get; set; } = [];
}

public sealed class CreateChatThreadRequest
{
    [Required]
    public Guid ClientId { get; set; }
}

public sealed class SendChatMessageRequest
{
    [Required]
    [MaxLength(4000)]
    public string Text { get; set; } = string.Empty;

    /// <summary>"business" (default) or "client" — client used for demo/testing inbound messages.</summary>
    [MaxLength(20)]
    public string? Sender { get; set; }
}

public sealed class NotificationDto
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string? LinkPath { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}

public sealed class UpdateBusinessSettingsRequest
{
    [Range(1, 12)]
    public int ServiceBayCount { get; set; }
}
