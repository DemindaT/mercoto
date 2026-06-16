using Supabase.Storage;
using Supabase.Storage.Exceptions;

namespace Mercoto.Api.Services;

public static class SupabaseBucketBootstrap
{
    private static readonly string[] DefaultImageMimes =
    [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/heic",
        "image/heif",
    ];

    public static async Task EnsureBucketsAsync(
        Supabase.Client supabaseClient,
        IEnumerable<string> bucketIds,
        ILogger logger,
        CancellationToken cancellationToken = default)
    {
        foreach (var bucketId in bucketIds.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            cancellationToken.ThrowIfCancellationRequested();

            var bucketOptions = new BucketUpsertOptions
            {
                Public = true,
                FileSizeLimit = "10mb",
                AllowedMimes = DefaultImageMimes.ToList(),
            };

            try
            {
                await supabaseClient.Storage.GetBucket(bucketId);
                await supabaseClient.Storage.UpdateBucket(bucketId, bucketOptions);
                logger.LogInformation(
                    "Supabase bucket '{Bucket}' exists — ensured public access for image previews",
                    bucketId);
            }
            catch (SupabaseStorageException ex) when (IsMissingBucket(ex))
            {
                try
                {
                    await supabaseClient.Storage.CreateBucket(bucketId, bucketOptions);

                    logger.LogInformation(
                        "Created public Supabase bucket '{Bucket}' (10 MB limit, image MIME types)",
                        bucketId);
                }
                catch (SupabaseStorageException createEx)
                {
                    logger.LogError(
                        createEx,
                        "Failed to create Supabase bucket '{Bucket}'. " +
                        "Check service role permissions and Storage API access.",
                        bucketId);
                    throw;
                }
            }
            catch (Exception ex)
            {
                logger.LogError(
                    ex,
                    "Failed to verify Supabase bucket '{Bucket}'",
                    bucketId);
                throw;
            }
        }
    }

    private static bool IsMissingBucket(SupabaseStorageException ex)
    {
        var message = ex.Message ?? string.Empty;
        return message.Contains("not found", StringComparison.OrdinalIgnoreCase) ||
               message.Contains("404", StringComparison.OrdinalIgnoreCase);
    }
}
