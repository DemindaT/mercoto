using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public interface ITokenService
{
    (string Token, DateTime ExpiresAtUtc) CreateAccessToken(AppUser user, DateTime? sessionExpiresAtUtc = null);
    (string Token, string TokenHash, DateTime ExpiresAtUtc) CreateRefreshToken(DateTime? expiresAtUtc = null);
    string HashToken(string token);
}

public sealed class TokenService(IOptions<JwtOptions> options) : ITokenService
{
    private readonly JwtOptions _jwt = options.Value;
    private readonly JwtSecurityTokenHandler _handler = new();

    public (string Token, DateTime ExpiresAtUtc) CreateAccessToken(AppUser user, DateTime? sessionExpiresAtUtc = null)
    {
        var now = DateTime.UtcNow;
        var configuredSessionEnd = now.AddHours(_jwt.SessionHours);
        var expires = sessionExpiresAtUtc.HasValue
            ? DateTime.SpecifyKind(
                sessionExpiresAtUtc.Value < configuredSessionEnd ? sessionExpiresAtUtc.Value : configuredSessionEnd,
                DateTimeKind.Utc)
            : configuredSessionEnd;

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Name, user.FullName),
            new("provider", user.Provider.ToString().ToLowerInvariant()),
        };

        var creds = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.SigningKey)),
            SecurityAlgorithms.HmacSha256);

        var token = _handler.CreateJwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            subject: new ClaimsIdentity(claims),
            notBefore: DateTime.UtcNow,
            expires: expires,
            signingCredentials: creds);

        return (_handler.WriteToken(token), expires);
    }

    public (string Token, string TokenHash, DateTime ExpiresAtUtc) CreateRefreshToken(DateTime? expiresAtUtc = null)
    {
        var bytes = RandomNumberGenerator.GetBytes(48);
        var raw = Convert.ToBase64String(bytes);
        var configuredSessionEnd = DateTime.UtcNow.AddHours(_jwt.SessionHours);
        var expires = expiresAtUtc.HasValue
            ? DateTime.SpecifyKind(
                expiresAtUtc.Value < configuredSessionEnd ? expiresAtUtc.Value : configuredSessionEnd,
                DateTimeKind.Utc)
            : configuredSessionEnd;
        return (raw, HashToken(raw), expires);
    }

    public string HashToken(string token)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToHexString(bytes);
    }
}
