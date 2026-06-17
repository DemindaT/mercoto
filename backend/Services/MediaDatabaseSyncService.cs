using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public sealed class MediaDatabaseSyncService(
    AppDbContext db,
    IBusinessAccessService businessAccess,
    ILogger<MediaDatabaseSyncService> logger) : IMediaDatabaseSyncService
{
    public async Task ApplyUploadAsync(
        Guid userId,
        MediaBindingDto binding,
        string publicUrl,
        StorageUploadResult storage,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await ApplyCoreAsync(userId, binding, publicUrl, storage, isReplace: false, previousUrl: null, cancellationToken);
            await db.SaveChangesAsync(cancellationToken);

            logger.LogInformation(
                "Synced media upload to database for {EntityType}/{EntityId}/{Field}",
                binding.EntityType,
                binding.EntityId,
                binding.Field);
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Failed to sync media upload to database for {EntityType}/{EntityId}/{Field}",
                binding.EntityType,
                binding.EntityId,
                binding.Field);
            throw;
        }
    }

    public async Task ApplyReplaceAsync(
        Guid userId,
        MediaBindingDto binding,
        string previousUrl,
        string newUrl,
        StorageUploadResult storage,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await ApplyCoreAsync(userId, binding, newUrl, storage, isReplace: true, previousUrl, cancellationToken);
            await db.SaveChangesAsync(cancellationToken);

            logger.LogInformation(
                "Synced media replace in database for {EntityType}/{EntityId}/{Field}",
                binding.EntityType,
                binding.EntityId,
                binding.Field);
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Failed to sync media replace in database for {EntityType}/{EntityId}/{Field}",
                binding.EntityType,
                binding.EntityId,
                binding.Field);
            throw;
        }
    }

    public async Task ApplyDeleteAsync(
        Guid userId,
        MediaBindingDto binding,
        string publicUrl,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await EnsureAccessAsync(userId, binding, cancellationToken);

            switch (binding.EntityType.ToLowerInvariant())
            {
                case MediaEntityTypes.User when binding.Field.Equals(MediaFieldKeys.Avatar, StringComparison.OrdinalIgnoreCase):
                    await ClearUserAvatarAsync(binding.EntityId, publicUrl, cancellationToken);
                    break;

                case MediaEntityTypes.Business when binding.Field.Equals(MediaFieldKeys.PhotoUrls, StringComparison.OrdinalIgnoreCase):
                    await RemoveFromBusinessGalleryAsync(binding.EntityId, publicUrl, cancellationToken);
                    break;

                case MediaEntityTypes.Business when binding.Field.Equals(MediaFieldKeys.LogoUrl, StringComparison.OrdinalIgnoreCase):
                    await ClearBusinessLogoAsync(binding.EntityId, publicUrl, cancellationToken);
                    break;

                case MediaEntityTypes.Quote when binding.Field.Equals(MediaFieldKeys.PhotoUrls, StringComparison.OrdinalIgnoreCase):
                    await RemoveFromQuotePhotosAsync(binding.EntityId, publicUrl, cancellationToken);
                    break;

                case MediaEntityTypes.Triage:
                case MediaEntityTypes.Attachment:
                    await RemoveAttachmentAsync(binding, publicUrl, cancellationToken);
                    break;

                default:
                    throw new InvalidOperationException(
                        $"Unsupported media binding: {binding.EntityType}/{binding.Field}");
            }

            await db.SaveChangesAsync(cancellationToken);

            logger.LogInformation(
                "Synced media delete in database for {EntityType}/{EntityId}/{Field}",
                binding.EntityType,
                binding.EntityId,
                binding.Field);
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Failed to sync media delete in database for {EntityType}/{EntityId}/{Field}",
                binding.EntityType,
                binding.EntityId,
                binding.Field);
            throw;
        }
    }

    private async Task ApplyCoreAsync(
        Guid userId,
        MediaBindingDto binding,
        string publicUrl,
        StorageUploadResult storage,
        bool isReplace,
        string? previousUrl,
        CancellationToken cancellationToken)
    {
        await EnsureAccessAsync(userId, binding, cancellationToken);

        switch (binding.EntityType.ToLowerInvariant())
        {
            case MediaEntityTypes.User when binding.Field.Equals(MediaFieldKeys.Avatar, StringComparison.OrdinalIgnoreCase):
                await SetUserAvatarAsync(binding.EntityId, publicUrl, cancellationToken);
                break;

            case MediaEntityTypes.Business when binding.Field.Equals(MediaFieldKeys.PhotoUrls, StringComparison.OrdinalIgnoreCase):
                if (isReplace && !string.IsNullOrWhiteSpace(previousUrl))
                {
                    await ReplaceInBusinessGalleryAsync(binding.EntityId, previousUrl, publicUrl, cancellationToken);
                }
                else
                {
                    await AppendToBusinessGalleryAsync(binding.EntityId, publicUrl, cancellationToken);
                }
                break;

            case MediaEntityTypes.Business when binding.Field.Equals(MediaFieldKeys.LogoUrl, StringComparison.OrdinalIgnoreCase):
                await SetBusinessLogoAsync(binding.EntityId, publicUrl, cancellationToken);
                break;

            case MediaEntityTypes.Quote when binding.Field.Equals(MediaFieldKeys.PhotoUrls, StringComparison.OrdinalIgnoreCase):
                if (isReplace && !string.IsNullOrWhiteSpace(previousUrl))
                {
                    await ReplaceInQuotePhotosAsync(binding.EntityId, previousUrl, publicUrl, cancellationToken);
                }
                else
                {
                    await AppendToQuotePhotosAsync(binding.EntityId, publicUrl, cancellationToken);
                }
                break;

            case MediaEntityTypes.Triage:
            case MediaEntityTypes.Attachment:
                if (isReplace && !string.IsNullOrWhiteSpace(previousUrl))
                {
                    await ReplaceAttachmentAsync(binding, previousUrl, publicUrl, storage, cancellationToken);
                }
                else
                {
                    await AddAttachmentAsync(binding, publicUrl, storage, userId, cancellationToken);
                }
                break;

            default:
                throw new InvalidOperationException(
                    $"Unsupported media binding: {binding.EntityType}/{binding.Field}");
        }
    }

    private async Task EnsureAccessAsync(Guid userId, MediaBindingDto binding, CancellationToken cancellationToken)
    {
        switch (binding.EntityType.ToLowerInvariant())
        {
            case MediaEntityTypes.User:
                if (binding.EntityId != userId)
                {
                    throw new UnauthorizedAccessException("You can only manage your own user media.");
                }
                break;

            case MediaEntityTypes.Business:
                if (!await businessAccess.HasBusinessAccessAsync(binding.EntityId, userId, cancellationToken))
                {
                    throw new UnauthorizedAccessException("You do not have access to this business.");
                }
                break;

            case MediaEntityTypes.Quote:
                var quote = await db.Quotes
                    .AsNoTracking()
                    .Select(x => new { x.Id, x.BusinessId })
                    .FirstOrDefaultAsync(x => x.Id == binding.EntityId, cancellationToken)
                    ?? throw new KeyNotFoundException("Quote not found.");

                if (!await businessAccess.HasBusinessAccessAsync(quote.BusinessId, userId, cancellationToken))
                {
                    throw new UnauthorizedAccessException("You do not have access to this quote.");
                }
                break;

            case MediaEntityTypes.Triage:
            case MediaEntityTypes.Attachment:
                if (binding.BusinessId is Guid businessId)
                {
                    if (!await businessAccess.HasBusinessAccessAsync(businessId, userId, cancellationToken))
                    {
                        throw new UnauthorizedAccessException("You do not have access to this business attachment.");
                    }
                }
                else if (binding.EntityId != userId)
                {
                    var ownsAttachment = await db.MediaAttachments
                        .AnyAsync(
                            x => x.EntityType == binding.EntityType &&
                                 x.EntityId == binding.EntityId &&
                                 x.UserId == userId,
                            cancellationToken);

                    if (!ownsAttachment)
                    {
                        throw new UnauthorizedAccessException("You do not have access to this attachment.");
                    }
                }
                break;

            default:
                throw new InvalidOperationException($"Unknown entity type '{binding.EntityType}'.");
        }
    }

    private async Task SetUserAvatarAsync(Guid userId, string publicUrl, CancellationToken cancellationToken)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => x.Id == userId, cancellationToken)
            ?? throw new KeyNotFoundException("User not found.");

        user.AvatarUrl = publicUrl;
        user.UpdatedAtUtc = DateTime.UtcNow;
    }

    private async Task ClearUserAvatarAsync(Guid userId, string publicUrl, CancellationToken cancellationToken)
    {
        var user = await db.Users.FirstOrDefaultAsync(x => x.Id == userId, cancellationToken)
            ?? throw new KeyNotFoundException("User not found.");

        if (string.Equals(user.AvatarUrl, publicUrl, StringComparison.OrdinalIgnoreCase))
        {
            user.AvatarUrl = null;
            user.UpdatedAtUtc = DateTime.UtcNow;
        }
    }

    private async Task AppendToBusinessGalleryAsync(Guid businessId, string publicUrl, CancellationToken cancellationToken)
    {
        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, cancellationToken)
            ?? throw new KeyNotFoundException("Business not found.");

        var photos = BusinessMappingExtensions.DeserializeIncludes(business.PhotoUrlsJson);
        if (!photos.Contains(publicUrl, StringComparer.OrdinalIgnoreCase))
        {
            photos.Add(publicUrl);
            business.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photos);
        }
    }

    private async Task ReplaceInBusinessGalleryAsync(
        Guid businessId,
        string previousUrl,
        string newUrl,
        CancellationToken cancellationToken)
    {
        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, cancellationToken)
            ?? throw new KeyNotFoundException("Business not found.");

        var photos = BusinessMappingExtensions.DeserializeIncludes(business.PhotoUrlsJson);
        var index = photos.FindIndex(x => string.Equals(x, previousUrl, StringComparison.OrdinalIgnoreCase));
        if (index >= 0)
        {
            photos[index] = newUrl;
        }
        else
        {
            photos.Add(newUrl);
        }

        business.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photos);
    }

    private async Task RemoveFromBusinessGalleryAsync(Guid businessId, string publicUrl, CancellationToken cancellationToken)
    {
        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, cancellationToken)
            ?? throw new KeyNotFoundException("Business not found.");

        var photos = BusinessMappingExtensions.DeserializeIncludes(business.PhotoUrlsJson)
            .Where(x => !string.Equals(x, publicUrl, StringComparison.OrdinalIgnoreCase))
            .ToList();

        business.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photos);
    }

    private async Task SetBusinessLogoAsync(Guid businessId, string publicUrl, CancellationToken cancellationToken)
    {
        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, cancellationToken)
            ?? throw new KeyNotFoundException("Business not found.");

        business.LogoUrl = publicUrl;
    }

    private async Task ClearBusinessLogoAsync(Guid businessId, string publicUrl, CancellationToken cancellationToken)
    {
        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, cancellationToken)
            ?? throw new KeyNotFoundException("Business not found.");

        if (string.Equals(business.LogoUrl, publicUrl, StringComparison.OrdinalIgnoreCase))
        {
            business.LogoUrl = null;
        }
    }

    private async Task AppendToQuotePhotosAsync(Guid quoteId, string publicUrl, CancellationToken cancellationToken)
    {
        var quote = await db.Quotes.FirstOrDefaultAsync(x => x.Id == quoteId, cancellationToken)
            ?? throw new KeyNotFoundException("Quote not found.");

        var photos = BusinessMappingExtensions.DeserializeIncludes(quote.PhotoUrlsJson);
        if (!photos.Contains(publicUrl, StringComparer.OrdinalIgnoreCase))
        {
            photos.Add(publicUrl);
            quote.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photos);
            quote.UpdatedAtUtc = DateTime.UtcNow;
        }
    }

    private async Task ReplaceInQuotePhotosAsync(
        Guid quoteId,
        string previousUrl,
        string newUrl,
        CancellationToken cancellationToken)
    {
        var quote = await db.Quotes.FirstOrDefaultAsync(x => x.Id == quoteId, cancellationToken)
            ?? throw new KeyNotFoundException("Quote not found.");

        var photos = BusinessMappingExtensions.DeserializeIncludes(quote.PhotoUrlsJson);
        var index = photos.FindIndex(x => string.Equals(x, previousUrl, StringComparison.OrdinalIgnoreCase));
        if (index >= 0)
        {
            photos[index] = newUrl;
        }
        else
        {
            photos.Add(newUrl);
        }

        quote.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photos);
        quote.UpdatedAtUtc = DateTime.UtcNow;
    }

    private async Task RemoveFromQuotePhotosAsync(Guid quoteId, string publicUrl, CancellationToken cancellationToken)
    {
        var quote = await db.Quotes.FirstOrDefaultAsync(x => x.Id == quoteId, cancellationToken)
            ?? throw new KeyNotFoundException("Quote not found.");

        var photos = BusinessMappingExtensions.DeserializeIncludes(quote.PhotoUrlsJson)
            .Where(x => !string.Equals(x, publicUrl, StringComparison.OrdinalIgnoreCase))
            .ToList();

        quote.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photos);
        quote.UpdatedAtUtc = DateTime.UtcNow;
    }

    private Task AddAttachmentAsync(
        MediaBindingDto binding,
        string publicUrl,
        StorageUploadResult storage,
        Guid userId,
        CancellationToken cancellationToken)
    {
        db.MediaAttachments.Add(new MediaAttachment
        {
            UserId = binding.EntityType.Equals(MediaEntityTypes.User, StringComparison.OrdinalIgnoreCase)
                ? binding.EntityId
                : userId,
            BusinessId = binding.BusinessId,
            EntityType = binding.EntityType,
            EntityId = binding.EntityId,
            FieldKey = binding.Field,
            PublicUrl = publicUrl,
            StoragePath = storage.StoragePath,
            Bucket = storage.Bucket,
            CreatedAtUtc = DateTime.UtcNow,
        });

        return Task.CompletedTask;
    }

    private async Task ReplaceAttachmentAsync(
        MediaBindingDto binding,
        string previousUrl,
        string newUrl,
        StorageUploadResult storage,
        CancellationToken cancellationToken)
    {
        var attachment = await db.MediaAttachments
            .FirstOrDefaultAsync(
                x => x.EntityType == binding.EntityType &&
                     x.EntityId == binding.EntityId &&
                     x.FieldKey == binding.Field &&
                     x.PublicUrl == previousUrl,
                cancellationToken);

        if (attachment is null)
        {
            await AddAttachmentAsync(binding, newUrl, storage, binding.EntityId, cancellationToken);
            return;
        }

        attachment.PublicUrl = newUrl;
        attachment.StoragePath = storage.StoragePath;
        attachment.Bucket = storage.Bucket;
    }

    private async Task RemoveAttachmentAsync(
        MediaBindingDto binding,
        string publicUrl,
        CancellationToken cancellationToken)
    {
        var attachments = await db.MediaAttachments
            .Where(
                x => x.EntityType == binding.EntityType &&
                     x.EntityId == binding.EntityId &&
                     x.FieldKey == binding.Field &&
                     x.PublicUrl == publicUrl)
            .ToListAsync(cancellationToken);

        db.MediaAttachments.RemoveRange(attachments);
    }
}
