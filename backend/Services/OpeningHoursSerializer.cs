using System.Text.Json;
using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public static class OpeningHoursSerializer
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
    };

    public static List<OpeningHoursDayDto> Deserialize(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<List<OpeningHoursDayDto>>(json, JsonOptions) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    public static string Serialize(IReadOnlyList<OpeningHoursDayDto>? hours)
    {
        if (hours is null || hours.Count == 0)
        {
            return "[]";
        }

        return JsonSerializer.Serialize(hours, JsonOptions);
    }
}
