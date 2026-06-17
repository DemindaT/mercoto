using System.ComponentModel.DataAnnotations;

namespace Mercoto.Api.Models;

/// <summary>
/// Supported entity types for database sync after storage operations.
/// Extend this list as new features gain persisted media fields.
/// </summary>
public static class MediaEntityTypes
{
    public const string User = "user";
    public const string Business = "business";
    public const string Quote = "quote";
    public const string Triage = "triage";
    public const string Attachment = "attachment";
}

/// <summary>
/// Known field keys mapped to database columns or attachment records.
/// </summary>
public static class MediaFieldKeys
{
    public const string Avatar = "avatar";
    public const string PhotoUrls = "photoUrls";
    public const string LogoUrl = "logoUrl";
    public const string DamagePhoto = "damagePhoto";
    public const string TriageProof = "triageProof";
}

public sealed class MediaBindingDto
{
    [Required]
    [MaxLength(40)]
    public string EntityType { get; set; } = string.Empty;

    public Guid EntityId { get; set; }

    [Required]
    [MaxLength(80)]
    public string Field { get; set; } = string.Empty;

    /// <summary>Optional business scope for triage / attachment records.</summary>
    public Guid? BusinessId { get; set; }
}

public sealed class MediaUploadResponse
{
    public required string Url { get; init; }
    public required string StoragePath { get; init; }
    public required string Bucket { get; init; }
    public MediaBindingDto? Binding { get; init; }
}

public sealed class MediaDeleteRequest
{
    [Required]
    [MaxLength(2048)]
    public string Url { get; set; } = string.Empty;

    public MediaBindingDto? Binding { get; set; }
}

public sealed class StorageUploadResult
{
    public required string PublicUrl { get; init; }
    public required string StoragePath { get; init; }
    public required string Bucket { get; init; }
}
