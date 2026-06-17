using System.Security.Claims;
using System.Text.Json;
using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public static class BusinessMappingExtensions
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public static Guid GetRequiredUserId(this ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(value, out var userId))
        {
            throw new UnauthorizedAccessException("Invalid user token.");
        }

        return userId;
    }

    public static string Slugify(string name)
    {
        var chars = name
            .Trim()
            .ToLowerInvariant()
            .Select(ch => char.IsLetterOrDigit(ch) ? ch : '-')
            .ToArray();

        var slug = new string(chars);
        while (slug.Contains("--", StringComparison.Ordinal))
        {
            slug = slug.Replace("--", "-", StringComparison.Ordinal);
        }

        return slug.Trim('-');
    }

    public static List<string> DeserializeIncludes(string? includesJson)
    {
        if (string.IsNullOrWhiteSpace(includesJson))
        {
            return [];
        }

        try
        {
            var includes = JsonSerializer.Deserialize<List<string>>(includesJson, JsonOptions);
            return includes ?? [];
        }
        catch
        {
            return [];
        }
    }

    public static string SerializeIncludes(IEnumerable<string> includes)
    {
        var cleaned = includes
            .Select(x => x.Trim())
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        return JsonSerializer.Serialize(cleaned, JsonOptions);
    }

    public static QuoteDigitalDetailsDto? DeserializeDigitalQuote(string? digitalQuoteJson)
    {
        if (string.IsNullOrWhiteSpace(digitalQuoteJson))
        {
            return null;
        }

        try
        {
            return JsonSerializer.Deserialize<QuoteDigitalDetailsDto>(digitalQuoteJson, JsonOptions);
        }
        catch
        {
            return null;
        }
    }

    public static string SerializeDigitalQuote(QuoteDigitalDetailsDto? digitalQuote)
    {
        if (digitalQuote is null)
        {
            return string.Empty;
        }

        return JsonSerializer.Serialize(digitalQuote, JsonOptions);
    }

    public static ServiceCategoryDto ToDto(this BusinessServiceCategory category) => new()
    {
        Id = category.Id,
        Name = category.Name,
        Slug = category.Slug,
    };

    public static ServiceDto ToDto(this BusinessService service) => new()
    {
        Id = service.Id,
        CategoryId = service.CategoryId,
        Name = service.Name,
        DurationMin = service.DurationMin,
        PriceMin = service.PriceMin,
        PriceMax = service.PriceMax,
        Includes = DeserializeIncludes(service.IncludesJson),
    };

    public static ClientDto ToDto(this BusinessClient client) => new()
    {
        Id = client.Id,
        Name = client.Name,
        Email = client.Email,
        Phone = client.Phone,
        IsBlocked = client.IsBlocked,
        CreatedAtUtc = client.CreatedAtUtc,
        Vehicles = client.Vehicles.Select(v => new ClientVehicleDto
        {
            Id = v.Id,
            Make = v.Make,
            Model = v.Model,
            Registration = v.Registration,
        }).ToList(),
    };

    public static AppointmentDto ToDto(this BusinessAppointment appointment) => new()
    {
        Id = appointment.Id,
        ClientId = appointment.ClientId,
        ClientName = appointment.Client?.Name,
        ServiceId = appointment.ServiceId,
        ServiceName = appointment.Service.Name,
        StaffName = appointment.StaffName,
        VehicleLabel = appointment.VehicleLabel,
        StartAtUtc = appointment.StartAtUtc,
        EndAtUtc = appointment.EndAtUtc,
        Status = appointment.Status.ToString(),
        Notes = appointment.Notes,
        Price = appointment.Price,
    };

    public static ChatMessageDto ToDto(this BusinessChatMessage message) => new()
    {
        Id = message.Id,
        Sender = message.Sender == ChatSenderType.Client ? "client" : "business",
        Text = message.Text,
        SentAtUtc = message.SentAtUtc,
    };

    public static ChatThreadDto ToDto(this BusinessChatThread thread)
    {
        var ordered = thread.Messages.OrderBy(m => m.SentAtUtc).ToList();
        var last = ordered.LastOrDefault();
        return new ChatThreadDto
        {
            Id = thread.Id,
            ClientId = thread.ClientId,
            ClientName = thread.Client?.Name ?? thread.ClientName,
            ClientEmail = thread.Client?.Email ?? string.Empty,
            VehicleLabel = thread.VehicleLabel,
            LastMessage = last?.Text ?? string.Empty,
            UpdatedAtUtc = last?.SentAtUtc ?? thread.UpdatedAtUtc,
            Unread = ordered.Count(m => m.Sender == ChatSenderType.Client && !m.IsReadByBusiness),
            Messages = ordered.Select(m => m.ToDto()).ToList(),
        };
    }

    public static NotificationDto ToDto(this BusinessNotification notification) => new()
    {
        Id = notification.Id,
        Type = notification.Type,
        Title = notification.Title,
        Body = notification.Body,
        LinkPath = notification.LinkPath,
        IsRead = notification.IsRead,
        CreatedAtUtc = notification.CreatedAtUtc,
    };

    public static QuoteDto ToDto(this BusinessQuote quote) => new()
    {
        Id = quote.Id,
        ClientId = quote.ClientId,
        ClientName = quote.Client?.Name,
        VehicleLabel = quote.VehicleLabel,
        Description = quote.Description,
        Status = quote.Status.ToString(),
        BidAmount = quote.BidAmount,
        EstimateMin = quote.EstimateMin,
        EstimateMax = quote.EstimateMax,
        CreatedAtUtc = quote.CreatedAtUtc,
        UpdatedAtUtc = quote.UpdatedAtUtc,
        PhotoUrls = DeserializeIncludes(quote.PhotoUrlsJson)
            .Select(url => MediaUrlHelper.NormalizePublicUrl(url))
            .Where(url => url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            .ToList(),
        LineItems = quote.LineItems.Select(item => new QuoteLineItemDto
        {
            Id = item.Id,
            Description = item.Description,
            Quantity = item.Quantity,
            UnitPrice = item.UnitPrice,
        }).ToList(),
        DigitalQuote = DeserializeDigitalQuote(quote.DigitalQuoteJson),
    };
}
