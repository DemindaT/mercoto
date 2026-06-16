using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public interface ISupabaseStorageService
{
    /// <summary>Upload a new file under the given folder path inside the bucket.</summary>
    Task<StorageUploadResult> UploadAsync(
        string folderPath,
        IFormFile file,
        string? bucket = null,
        CancellationToken cancellationToken = default);

    /// <summary>Replace an existing file: deletes the old object (when provided) then uploads the new one.</summary>
    Task<StorageUploadResult> ReplaceAsync(
        string folderPath,
        IFormFile file,
        string? existingUrl,
        string? bucket = null,
        CancellationToken cancellationToken = default);

    /// <summary>Delete a file from storage using its public CDN URL.</summary>
    Task DeleteByUrlAsync(string publicUrl, CancellationToken cancellationToken = default);

    /// <summary>Delete a file from storage using bucket + relative path.</summary>
    Task DeleteByPathAsync(
        string bucket,
        string storagePath,
        CancellationToken cancellationToken = default);

    /// <summary>Parse a Supabase public URL into bucket and relative storage path.</summary>
    bool TryParsePublicUrl(string publicUrl, out string bucket, out string storagePath);
}
