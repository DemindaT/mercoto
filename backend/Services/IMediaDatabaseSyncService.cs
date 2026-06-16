using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public interface IMediaDatabaseSyncService
{
    /// <summary>Persist a newly uploaded URL against the bound entity field.</summary>
    Task ApplyUploadAsync(
        Guid userId,
        MediaBindingDto binding,
        string publicUrl,
        StorageUploadResult storage,
        CancellationToken cancellationToken = default);

    /// <summary>Swap an existing URL for a replacement in the bound entity field.</summary>
    Task ApplyReplaceAsync(
        Guid userId,
        MediaBindingDto binding,
        string previousUrl,
        string newUrl,
        StorageUploadResult storage,
        CancellationToken cancellationToken = default);

    /// <summary>Clear the bound entity field and remove the URL from persisted records.</summary>
    Task ApplyDeleteAsync(
        Guid userId,
        MediaBindingDto binding,
        string publicUrl,
        CancellationToken cancellationToken = default);
}
