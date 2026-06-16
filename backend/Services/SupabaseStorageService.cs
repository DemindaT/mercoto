using System.Text.RegularExpressions;
using Microsoft.Extensions.Options;
using Mercoto.Api.Models;
using Supabase;
using Supabase.Storage;
using Supabase.Storage.Exceptions;

namespace Mercoto.Api.Services;

public sealed partial class SupabaseStorageService(
    Supabase.Client supabaseClient,
    IOptions<MercotoSupabaseOptions> options,
    ILogger<SupabaseStorageService> logger) : ISupabaseStorageService
{
    private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/heic",
        "image/heif",
    };

    private readonly MercotoSupabaseOptions _options = options.Value;

    public async Task<StorageUploadResult> UploadAsync(
        string folderPath,
        IFormFile file,
        string? bucket = null,
        CancellationToken cancellationToken = default)
    {
        ValidateFile(file);
        bucket = ResolveBucket(bucket);
        var storagePath = BuildStoragePath(folderPath, file.FileName);

        try
        {
            var bytes = await ReadFileBytesAsync(file, cancellationToken);
            var storage = supabaseClient.Storage.From(bucket);

            await storage.Upload(
                bytes,
                storagePath,
                new Supabase.Storage.FileOptions { CacheControl = "3600", Upsert = false });

            var publicUrl = MediaUrlHelper.BuildPublicStorageUrl(_options, bucket, storagePath);

            logger.LogInformation(
                "Uploaded media to Supabase bucket {Bucket} at {StoragePath}",
                bucket,
                storagePath);

            return new StorageUploadResult
            {
                PublicUrl = publicUrl,
                StoragePath = storagePath,
                Bucket = bucket,
            };
        }
        catch (SupabaseStorageException ex)
        {
            logger.LogError(
                ex,
                "Supabase storage upload blocked for bucket {Bucket}, path {StoragePath}. " +
                "Verify the bucket exists, is public (if serving via CDN), and RLS policies allow insert for the service role.",
                bucket,
                storagePath);
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Unexpected error uploading to Supabase bucket {Bucket}, path {StoragePath}",
                bucket,
                storagePath);
            throw;
        }
    }

    public async Task<StorageUploadResult> ReplaceAsync(
        string folderPath,
        IFormFile file,
        string? existingUrl,
        string? bucket = null,
        CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrWhiteSpace(existingUrl))
        {
            try
            {
                await DeleteByUrlAsync(existingUrl, cancellationToken);
            }
            catch (Exception ex)
            {
                logger.LogWarning(
                    ex,
                    "Could not delete existing media at {ExistingUrl} before replace; continuing with upload",
                    existingUrl);
            }
        }

        return await UploadAsync(folderPath, file, bucket, cancellationToken);
    }

    public async Task DeleteByUrlAsync(string publicUrl, CancellationToken cancellationToken = default)
    {
        if (!TryParsePublicUrl(publicUrl, out var bucket, out var storagePath))
        {
            logger.LogWarning("Skipping Supabase delete — URL is not a recognized Supabase public object URL: {Url}", publicUrl);
            return;
        }

        await DeleteByPathAsync(bucket, storagePath, cancellationToken);
    }

    public async Task DeleteByPathAsync(
        string bucket,
        string storagePath,
        CancellationToken cancellationToken = default)
    {
        bucket = ResolveBucket(bucket);
        storagePath = NormalizeStoragePath(storagePath);

        try
        {
            var storage = supabaseClient.Storage.From(bucket);
            await storage.Remove([storagePath]);

            logger.LogInformation(
                "Deleted media from Supabase bucket {Bucket} at {StoragePath}",
                bucket,
                storagePath);
        }
        catch (SupabaseStorageException ex)
        {
            logger.LogError(
                ex,
                "Supabase storage delete blocked for bucket {Bucket}, path {StoragePath}. " +
                "Check RLS policies allow delete for the service role.",
                bucket,
                storagePath);
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Unexpected error deleting from Supabase bucket {Bucket}, path {StoragePath}",
                bucket,
                storagePath);
            throw;
        }
    }

    public bool TryParsePublicUrl(string publicUrl, out string bucket, out string storagePath)
    {
        bucket = string.Empty;
        storagePath = string.Empty;

        if (string.IsNullOrWhiteSpace(publicUrl))
        {
            return false;
        }

        var match = SupabasePublicUrlRegex().Match(publicUrl.Trim());
        if (!match.Success)
        {
            return false;
        }

        bucket = match.Groups["bucket"].Value;
        storagePath = Uri.UnescapeDataString(match.Groups["path"].Value);
        return !string.IsNullOrWhiteSpace(bucket) && !string.IsNullOrWhiteSpace(storagePath);
    }

    private void ValidateFile(IFormFile file)
    {
        if (file.Length <= 0)
        {
            throw new InvalidOperationException("Uploaded file is empty.");
        }

        if (file.Length > _options.MaxUploadBytes)
        {
            throw new InvalidOperationException(
                $"File exceeds maximum upload size of {_options.MaxUploadBytes / (1024 * 1024)} MB.");
        }

        if (!string.IsNullOrWhiteSpace(file.ContentType) &&
            !AllowedContentTypes.Contains(file.ContentType))
        {
            throw new InvalidOperationException(
                $"Unsupported content type '{file.ContentType}'. Allowed types: JPEG, PNG, WebP, GIF, HEIC.");
        }
    }

    private static async Task<byte[]> ReadFileBytesAsync(IFormFile file, CancellationToken cancellationToken)
    {
        await using var stream = new MemoryStream();
        await file.CopyToAsync(stream, cancellationToken);
        return stream.ToArray();
    }

    private static string BuildStoragePath(string folderPath, string originalFileName)
    {
        var folder = NormalizeFolder(folderPath);
        var extension = Path.GetExtension(originalFileName);

        if (string.IsNullOrWhiteSpace(extension) || extension.Length > 10)
        {
            extension = ".jpg";
        }

        extension = extension.ToLowerInvariant();
        var fileName = $"{Guid.NewGuid():N}{extension}";

        return string.IsNullOrEmpty(folder) ? fileName : $"{folder}/{fileName}";
    }

    private static string NormalizeFolder(string folderPath)
    {
        if (string.IsNullOrWhiteSpace(folderPath))
        {
            return string.Empty;
        }

        var trimmed = folderPath.Trim().Trim('/');
        var segments = trimmed
            .Split('/', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(segment => SanitizePathSegment(segment))
            .Where(segment => !string.IsNullOrWhiteSpace(segment));

        return string.Join('/', segments);
    }

    private static string NormalizeStoragePath(string storagePath) =>
        storagePath.Trim().TrimStart('/');

    private static string SanitizePathSegment(string segment)
    {
        var chars = segment
            .Trim()
            .ToLowerInvariant()
            .Select(ch => char.IsLetterOrDigit(ch) || ch is '-' or '_' ? ch : '-')
            .ToArray();

        var cleaned = new string(chars).Trim('-');
        return string.IsNullOrWhiteSpace(cleaned) ? "media" : cleaned;
    }

    private string ResolveBucket(string? bucket) =>
        string.IsNullOrWhiteSpace(bucket) ? _options.DefaultBucket : bucket.Trim();

    [GeneratedRegex(
        @"https?://[^/]+/storage/v1/object/public/(?<bucket>[^/]+)/(?<path>.+)$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SupabasePublicUrlRegex();
}
