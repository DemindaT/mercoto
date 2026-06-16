using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/media")]
public sealed class MediaController(
    ISupabaseStorageService storage,
    IMediaDatabaseSyncService databaseSync,
    ILogger<MediaController> logger) : ControllerBase
{
    /// <summary>
    /// Upload a new image to Supabase Storage.
    /// Optionally bind to a database entity/field for automatic persistence.
    /// </summary>
    [HttpPost("upload")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 12 * 1024 * 1024)]
    public async Task<ActionResult<MediaUploadResponse>> Upload(
        [FromForm] MediaUploadFormRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var userId = User.GetRequiredUserId();
            var result = await storage.UploadAsync(
                request.Folder,
                request.File,
                request.Bucket,
                cancellationToken);

            var binding = request.ToBinding();
            if (binding is not null)
            {
                await databaseSync.ApplyUploadAsync(userId, binding, result.PublicUrl, result, cancellationToken);
            }

            return Ok(ToResponse(result, binding));
        }
        catch (UnauthorizedAccessException ex)
        {
            logger.LogWarning(ex, "Media upload forbidden");
            return Forbid();
        }
        catch (KeyNotFoundException ex)
        {
            logger.LogWarning(ex, "Media upload target not found");
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            logger.LogWarning(ex, "Media upload validation failed");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Media upload failed for folder {Folder}", request.Folder);
            return StatusCode(
                StatusCodes.Status502BadGateway,
                new
                {
                    message = "Image upload failed. Check Supabase bucket configuration and RLS policies.",
                    detail = ex.Message,
                });
        }
    }

    /// <summary>
    /// Replace an existing image: deletes the old file from storage, uploads the new one,
    /// and updates the bound database field when provided.
    /// </summary>
    [HttpPut("replace")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 12 * 1024 * 1024)]
    public async Task<ActionResult<MediaUploadResponse>> Replace(
        [FromForm] MediaReplaceFormRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var userId = User.GetRequiredUserId();
            var result = await storage.ReplaceAsync(
                request.Folder,
                request.File,
                request.ExistingUrl,
                request.Bucket,
                cancellationToken);

            var binding = request.ToBinding();
            if (binding is not null && !string.IsNullOrWhiteSpace(request.ExistingUrl))
            {
                await databaseSync.ApplyReplaceAsync(
                    userId,
                    binding,
                    request.ExistingUrl,
                    result.PublicUrl,
                    result,
                    cancellationToken);
            }
            else if (binding is not null)
            {
                await databaseSync.ApplyUploadAsync(userId, binding, result.PublicUrl, result, cancellationToken);
            }

            return Ok(ToResponse(result, binding));
        }
        catch (UnauthorizedAccessException ex)
        {
            logger.LogWarning(ex, "Media replace forbidden");
            return Forbid();
        }
        catch (KeyNotFoundException ex)
        {
            logger.LogWarning(ex, "Media replace target not found");
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            logger.LogWarning(ex, "Media replace validation failed");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            logger.LogError(
                ex,
                "Media replace failed for folder {Folder}, existing {ExistingUrl}",
                request.Folder,
                request.ExistingUrl);
            return StatusCode(
                StatusCodes.Status502BadGateway,
                new
                {
                    message = "Image replace failed. Check Supabase bucket configuration and RLS policies.",
                    detail = ex.Message,
                });
        }
    }

    /// <summary>
    /// Delete an image from Supabase Storage and clear/null the bound database field when provided.
    /// </summary>
    [HttpDelete]
    public async Task<IActionResult> Delete(
        [FromBody] MediaDeleteRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var userId = User.GetRequiredUserId();

            if (request.Binding is not null)
            {
                await databaseSync.ApplyDeleteAsync(userId, request.Binding, request.Url, cancellationToken);
            }

            await storage.DeleteByUrlAsync(request.Url, cancellationToken);
            return NoContent();
        }
        catch (UnauthorizedAccessException ex)
        {
            logger.LogWarning(ex, "Media delete forbidden");
            return Forbid();
        }
        catch (KeyNotFoundException ex)
        {
            logger.LogWarning(ex, "Media delete target not found");
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            logger.LogWarning(ex, "Media delete validation failed");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Media delete failed for url {Url}", request.Url);
            return StatusCode(
                StatusCodes.Status502BadGateway,
                new
                {
                    message = "Image delete failed. Check Supabase bucket configuration and RLS policies.",
                    detail = ex.Message,
                });
        }
    }

    private static MediaUploadResponse ToResponse(StorageUploadResult result, MediaBindingDto? binding) =>
        new()
        {
            Url = result.PublicUrl,
            StoragePath = result.StoragePath,
            Bucket = result.Bucket,
            Binding = binding,
        };
}

public sealed class MediaUploadFormRequest
{
    [Required]
    public IFormFile File { get; set; } = null!;

    /// <summary>Dynamic folder path, e.g. users/profiles, job-cards/triage, businesses/gallery.</summary>
    [Required]
    [MaxLength(300)]
    public string Folder { get; set; } = string.Empty;

    [MaxLength(120)]
    public string? Bucket { get; set; }

    [MaxLength(40)]
    public string? EntityType { get; set; }

    public Guid? EntityId { get; set; }

    [MaxLength(80)]
    public string? Field { get; set; }

    public Guid? BusinessId { get; set; }

    public MediaBindingDto? ToBinding()
    {
        if (string.IsNullOrWhiteSpace(EntityType) ||
            string.IsNullOrWhiteSpace(Field) ||
            EntityId is null ||
            EntityId == Guid.Empty)
        {
            return null;
        }

        return new MediaBindingDto
        {
            EntityType = EntityType.Trim(),
            EntityId = EntityId.Value,
            Field = Field.Trim(),
            BusinessId = BusinessId,
        };
    }
}

public sealed class MediaReplaceFormRequest
{
    [Required]
    public IFormFile File { get; set; } = null!;

    [Required]
    [MaxLength(300)]
    public string Folder { get; set; } = string.Empty;

    [MaxLength(120)]
    public string? Bucket { get; set; }

    [MaxLength(2048)]
    public string? ExistingUrl { get; set; }

    [MaxLength(40)]
    public string? EntityType { get; set; }

    public Guid? EntityId { get; set; }

    [MaxLength(80)]
    public string? Field { get; set; }

    public Guid? BusinessId { get; set; }

    public MediaBindingDto? ToBinding()
    {
        if (string.IsNullOrWhiteSpace(EntityType) ||
            string.IsNullOrWhiteSpace(Field) ||
            EntityId is null ||
            EntityId == Guid.Empty)
        {
            return null;
        }

        return new MediaBindingDto
        {
            EntityType = EntityType.Trim(),
            EntityId = EntityId.Value,
            Field = Field.Trim(),
            BusinessId = BusinessId,
        };
    }
}
