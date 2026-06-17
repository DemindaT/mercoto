using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public static class MediaUrlHelper
{
    public static string BuildPublicStorageUrl(MercotoSupabaseOptions options, string bucket, string storagePath)
    {
        var baseUrl = options.Url.TrimEnd('/');
        var normalizedPath = storagePath.Trim().TrimStart('/');
        var encodedPath = string.Join(
            '/',
            normalizedPath.Split('/', StringSplitOptions.RemoveEmptyEntries)
                .Select(segment => Uri.EscapeDataString(segment)));

        return $"{baseUrl}/storage/v1/object/public/{bucket}/{encodedPath}";
    }

    public static string NormalizePublicUrl(string? url, MercotoSupabaseOptions? options = null)
    {
        if (string.IsNullOrWhiteSpace(url))
        {
            return string.Empty;
        }

        var trimmed = url.Trim();

        if (trimmed.StartsWith("http://", StringComparison.OrdinalIgnoreCase))
        {
            trimmed = string.Concat("https://", trimmed.AsSpan("http://".Length));
        }

        if (options is not null &&
            !string.IsNullOrWhiteSpace(options.Url) &&
            trimmed.StartsWith("/storage/", StringComparison.OrdinalIgnoreCase))
        {
            trimmed = $"{options.Url.TrimEnd('/')}{trimmed}";
        }

        return trimmed;
    }

    public static List<string> NormalizePhotoUrls(IEnumerable<string> urls, MercotoSupabaseOptions? options = null) =>
        urls
            .Select(url => NormalizePublicUrl(url, options))
            .Where(url => url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

    public static string? ResolveBrandLogoUrl(string? url, MercotoSupabaseOptions? options = null)
    {
        var normalized = NormalizePublicUrl(url, options);
        if (string.IsNullOrWhiteSpace(normalized))
        {
            return null;
        }

        if (normalized.StartsWith("data:", StringComparison.OrdinalIgnoreCase) ||
            normalized.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
        {
            return normalized;
        }

        return null;
    }

    public static string? ResolveBrandLogoFromPhotos(IEnumerable<string> photos, MercotoSupabaseOptions? options = null)
    {
        foreach (var photo in photos)
        {
            var resolved = ResolveBrandLogoUrl(photo, options);
            if (!string.IsNullOrWhiteSpace(resolved))
            {
                return resolved;
            }
        }

        return null;
    }
}
