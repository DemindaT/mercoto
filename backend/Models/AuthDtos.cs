using System.ComponentModel.DataAnnotations;

namespace Mercoto.Api.Models;

public sealed class GoogleAuthRequest
{
    [Required]
    public string IdToken { get; set; } = string.Empty;
}

public sealed class EmailLookupRequest
{
    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;
}

public class EmailAuthRequest
{
    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    [MaxLength(128)]
    public string Password { get; set; } = string.Empty;
}

public sealed class EmailRegisterRequest : EmailAuthRequest
{
    [Required]
    [MaxLength(256)]
    public string FullName { get; set; } = string.Empty;
}

public sealed class PasswordResetRequest
{
    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;
}

public sealed class PasswordResetConfirmRequest
{
    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    [MaxLength(128)]
    public string NewPassword { get; set; } = string.Empty;

    [Required]
    public string ResetToken { get; set; } = string.Empty;
}

public sealed class RefreshTokenRequest
{
    [Required]
    public string RefreshToken { get; set; } = string.Empty;
}

public sealed class EmailLookupResponse
{
    public required string Email { get; set; }
    public bool Exists { get; set; }
    public string? Provider { get; set; }
}

public sealed class PasswordResetResponse
{
    public required string Message { get; set; }
    public string? ResetToken { get; set; }
}

public sealed class AuthUserDto
{
    public required Guid Id { get; set; }
    public required string FullName { get; set; }
    public required string Email { get; set; }
    public string? AvatarUrl { get; set; }
    public required string Provider { get; set; }
}

public sealed class AuthBusinessDto
{
    public required Guid Id { get; set; }
    public required string Name { get; set; }
    public required string Role { get; set; }
}

public sealed class AuthResponse
{
    public required string AccessToken { get; set; }
    public required DateTime AccessTokenExpiresAtUtc { get; set; }
    public required string RefreshToken { get; set; }
    public required DateTime RefreshTokenExpiresAtUtc { get; set; }
    public required AuthUserDto User { get; set; }
    public required IReadOnlyList<AuthBusinessDto> Businesses { get; set; }
    public bool IsNewUser { get; set; }
    public bool RequiresBusinessSetup { get; set; }
}
