using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

/// <summary>In-memory storage stub used by integration tests (Testing environment).</summary>
public sealed class NoOpSupabaseStorageService : ISupabaseStorageService
{
    public Task<StorageUploadResult> UploadAsync(
        string folderPath,
        IFormFile file,
        string? bucket = null,
        CancellationToken cancellationToken = default)
    {
        var folder = string.IsNullOrWhiteSpace(folderPath) ? "media" : folderPath.Trim('/');
        var extension = Path.GetExtension(file.FileName);
        if (string.IsNullOrWhiteSpace(extension))
        {
            extension = ".jpg";
        }

        var storagePath = $"{folder}/{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
        bucket ??= "test-bucket";

        return Task.FromResult(new StorageUploadResult
        {
            PublicUrl = $"https://test.local/storage/v1/object/public/{bucket}/{storagePath}",
            StoragePath = storagePath,
            Bucket = bucket,
        });
    }

    public Task<StorageUploadResult> ReplaceAsync(
        string folderPath,
        IFormFile file,
        string? existingUrl,
        string? bucket = null,
        CancellationToken cancellationToken = default) =>
        UploadAsync(folderPath, file, bucket, cancellationToken);

    public Task DeleteByUrlAsync(string publicUrl, CancellationToken cancellationToken = default) =>
        Task.CompletedTask;

    public Task DeleteByPathAsync(
        string bucket,
        string storagePath,
        CancellationToken cancellationToken = default) =>
        Task.CompletedTask;

    public bool TryParsePublicUrl(string publicUrl, out string bucket, out string storagePath)
    {
        bucket = "test-bucket";
        storagePath = "media/test.jpg";
        return !string.IsNullOrWhiteSpace(publicUrl);
    }
}
