namespace Mercoto.Api.Models;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "Mercoto.Api";
    public string Audience { get; set; } = "Mercoto.Client";
    public string SigningKey { get; set; } = "change-this-signing-key-with-at-least-32-characters";
    /// <summary>
    /// Absolute authenticated session lifetime. Both access and refresh tokens expire at this boundary.
    /// </summary>
    public int SessionHours { get; set; } = 8;
}

public sealed class GoogleAuthOptions
{
    public const string SectionName = "GoogleAuth";

    public string ClientId { get; set; } = string.Empty;
}
