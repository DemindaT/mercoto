using Google.Apis.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(
    AppDbContext db,
    ITokenService tokenService,
    IPasswordHasher<AppUser> passwordHasher,
    IOptions<GoogleAuthOptions> googleOptions,
    IWebHostEnvironment environment,
    ILogger<AuthController> logger) : ControllerBase
{
    /// <summary>Development-only token for API testing without Google OAuth.</summary>
    [AllowAnonymous]
    [HttpPost("dev-token")]
    public async Task<ActionResult<AuthResponse>> DevToken(CancellationToken ct)
    {
        if (!environment.IsDevelopment() && !environment.IsEnvironment("Testing"))
        {
            return NotFound();
        }

        var user = await db.Users
            .FirstOrDefaultAsync(x => x.Email == "owner@mercoto.dev", ct);
        if (user is null)
        {
            return NotFound(new { message = "Seed user owner@mercoto.dev not found." });
        }

        var memberships = await db.BusinessMemberships
            .Include(x => x.Business)
            .Where(x => x.UserId == user.Id)
            .ToListAsync(ct);

        var (accessToken, accessExpiry) = tokenService.CreateAccessToken(user);
        var (refreshRaw, refreshHash, refreshExpiry) = tokenService.CreateRefreshToken();

        await db.RefreshTokens.AddAsync(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = refreshHash,
            ExpiresAtUtc = refreshExpiry,
            CreatedByIp = HttpContext.Connection.RemoteIpAddress?.ToString(),
        }, ct);
        await db.SaveChangesAsync(ct);

        return Ok(new AuthResponse
        {
            AccessToken = accessToken,
            AccessTokenExpiresAtUtc = accessExpiry,
            RefreshToken = refreshRaw,
            RefreshTokenExpiresAtUtc = refreshExpiry,
            User = new AuthUserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                AvatarUrl = user.AvatarUrl,
                Provider = user.Provider.ToString().ToLowerInvariant(),
            },
            Businesses = memberships.Select(x => new AuthBusinessDto
            {
                Id = x.BusinessId,
                Name = x.Business.Name,
                Role = x.Role.ToString(),
            }).ToList(),
            IsNewUser = false,
            RequiresBusinessSetup = false,
        });
    }

    [AllowAnonymous]
    [HttpPost("lookup-email")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<EmailLookupResponse>> LookupEmail([FromBody] EmailLookupRequest request, CancellationToken ct)
    {
        var email = NormalizeEmail(request.Email);
        var existing = await db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Email == email, ct);

        return Ok(new EmailLookupResponse
        {
            Email = email,
            Exists = existing is not null,
            Provider = existing?.Provider.ToString().ToLowerInvariant(),
        });
    }

    [AllowAnonymous]
    [HttpPost("register-email")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<AuthResponse>> RegisterEmail([FromBody] EmailRegisterRequest request, CancellationToken ct)
    {
        var email = NormalizeEmail(request.Email);
        var fullName = request.FullName.Trim();

        if (string.IsNullOrWhiteSpace(fullName))
        {
            return BadRequest(new { message = "Full name is required." });
        }

        if (!IsPasswordStrong(request.Password))
        {
            return BadRequest(new
            {
                message = "Password must be at least 8 characters and include letters and numbers.",
            });
        }

        var existing = await db.Users
            .Include(x => x.Memberships)
            .ThenInclude(x => x.Business)
            .FirstOrDefaultAsync(x => x.Email == email, ct);

        if (existing is not null)
        {
            if (!string.IsNullOrWhiteSpace(existing.PasswordHash))
            {
                return Conflict(new { message = "An account with this email already exists. Please sign in." });
            }

            return Conflict(new
            {
                message = "This email is linked to Google sign-in. Please continue with Google.",
            });
        }

        var user = new AppUser
        {
            Email = email,
            FullName = fullName,
            Provider = AuthProvider.Email,
            AvatarUrl = null,
        };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        await db.Users.AddAsync(user, ct);
        var memberships = await EnsureStarterBusinessAsync(user, ct);
        var response = await CreateAuthResponseAsync(user, memberships, isNewUser: true, requiresBusinessSetup: true, ct);
        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("login-email")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<AuthResponse>> LoginEmail([FromBody] EmailAuthRequest request, CancellationToken ct)
    {
        var email = NormalizeEmail(request.Email);
        var user = await db.Users
            .Include(x => x.Memberships)
            .ThenInclude(x => x.Business)
            .FirstOrDefaultAsync(x => x.Email == email, ct);

        if (user is null || string.IsNullOrWhiteSpace(user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        if (!user.IsActive)
        {
            return Unauthorized(new { message = "This account is deactivated." });
        }

        var verification = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (verification == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        if (verification == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = passwordHasher.HashPassword(user, request.Password);
        }

        user.Provider = AuthProvider.Email;
        user.UpdatedAtUtc = DateTime.UtcNow;

        var memberships = user.Memberships.ToList();
        var requiresBusinessSetup = memberships.Count == 0;
        if (requiresBusinessSetup)
        {
            memberships = await EnsureStarterBusinessAsync(user, ct);
        }

        var response = await CreateAuthResponseAsync(user, memberships, isNewUser: false, requiresBusinessSetup, ct);
        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("forgot-password")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<PasswordResetResponse>> ForgotPassword([FromBody] PasswordResetRequest request, CancellationToken ct)
    {
        var email = NormalizeEmail(request.Email);
        var user = await db.Users.FirstOrDefaultAsync(x => x.Email == email, ct);
        string? rawToken = null;

        if (user is not null && !string.IsNullOrWhiteSpace(user.PasswordHash))
        {
            rawToken = Convert.ToHexString(System.Security.Cryptography.RandomNumberGenerator.GetBytes(32));
            user.PasswordResetTokenHash = tokenService.HashToken(rawToken);
            user.PasswordResetTokenExpiresAtUtc = DateTime.UtcNow.AddMinutes(30);
            user.UpdatedAtUtc = DateTime.UtcNow;
            await db.SaveChangesAsync(ct);
        }

        return Ok(new PasswordResetResponse
        {
            Message = "If an account exists for this email, a password reset link has been sent.",
            ResetToken = environment.IsDevelopment() ? rawToken : null,
        });
    }

    [AllowAnonymous]
    [HttpPost("reset-password")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<PasswordResetResponse>> ResetPassword([FromBody] PasswordResetConfirmRequest request, CancellationToken ct)
    {
        if (!IsPasswordStrong(request.NewPassword))
        {
            return BadRequest(new
            {
                message = "Password must be at least 8 characters and include letters and numbers.",
            });
        }

        var email = NormalizeEmail(request.Email);
        var user = await db.Users.FirstOrDefaultAsync(x => x.Email == email, ct);
        if (user is null || string.IsNullOrWhiteSpace(user.PasswordResetTokenHash) || !user.PasswordResetTokenExpiresAtUtc.HasValue)
        {
            return BadRequest(new { message = "Invalid or expired password reset token." });
        }

        var providedHash = tokenService.HashToken(request.ResetToken.Trim());
        if (!string.Equals(user.PasswordResetTokenHash, providedHash, StringComparison.Ordinal) ||
            user.PasswordResetTokenExpiresAtUtc.Value <= DateTime.UtcNow)
        {
            return BadRequest(new { message = "Invalid or expired password reset token." });
        }

        user.PasswordHash = passwordHasher.HashPassword(user, request.NewPassword);
        user.Provider = AuthProvider.Email;
        user.PasswordResetTokenHash = null;
        user.PasswordResetTokenExpiresAtUtc = null;
        user.UpdatedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new PasswordResetResponse
        {
            Message = "Password has been reset. You can now sign in.",
        });
    }

    [AllowAnonymous]
    [HttpPost("google")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<AuthResponse>> LoginWithGoogle([FromBody] GoogleAuthRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.IdToken))
        {
            logger.LogWarning("Google login rejected: missing idToken in request body.");
            return BadRequest(new { message = "Google ID token is required." });
        }

        if (string.IsNullOrWhiteSpace(googleOptions.Value.ClientId))
        {
            logger.LogError("Google login failed: GoogleAuth:ClientId is not configured.");
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                message = "Google auth is not configured. Set GoogleAuth:ClientId in appsettings.",
            });
        }

        GoogleJsonWebSignature.Payload payload;
        try
        {
            payload = await GoogleJsonWebSignature.ValidateAsync(request.IdToken, new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = [googleOptions.Value.ClientId],
            });
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Google ID token validation failed.");
            return Unauthorized(new { message = "Invalid Google token." });
        }

        var email = payload.Email?.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email))
        {
            logger.LogWarning("Google login rejected: token has no email for subject {Subject}.", payload.Subject);
            return Unauthorized(new { message = "Google account email not found." });
        }

        logger.LogInformation("Google token validated for {Email}.", email);

        try
        {
            var user = await db.Users
                .Include(x => x.Memberships)
                .ThenInclude(x => x.Business)
                .FirstOrDefaultAsync(x => x.GoogleSubject == payload.Subject || x.Email == email, ct);
            var isNewUser = user is null;
            var requiresBusinessSetup = isNewUser;

            if (user is null)
            {
                user = new AppUser
                {
                    Email = email,
                    FullName = payload.Name ?? payload.GivenName ?? email,
                    GoogleSubject = payload.Subject,
                    AvatarUrl = payload.Picture,
                    Provider = AuthProvider.Google,
                };
                await db.Users.AddAsync(user, ct);
                logger.LogInformation("Creating new user for Google account {Email}.", email);
            }
            else
            {
                user.GoogleSubject = payload.Subject;
                user.Provider = AuthProvider.Google;
                user.FullName = payload.Name ?? user.FullName;
                user.AvatarUrl = payload.Picture ?? user.AvatarUrl;
                user.UpdatedAtUtc = DateTime.UtcNow;
                logger.LogInformation("Updating existing user {UserId} from Google login.", user.Id);
            }

            var memberships = await db.BusinessMemberships
                .Include(x => x.Business)
                .Where(x => x.UserId == user.Id)
                .OrderBy(x => x.Role)
                .ToListAsync(ct);

            if (memberships.Count == 0)
            {
                requiresBusinessSetup = true;
                var starterBusiness = new Business
                {
                    Name = $"{user.FullName}'s Garage",
                    City = "Colombo",
                    District = "Colombo",
                };

                var starterMembership = new BusinessMembership
                {
                    User = user,
                    Business = starterBusiness,
                    Role = BusinessRole.Owner,
                };

                await db.Businesses.AddAsync(starterBusiness, ct);
                await db.BusinessMemberships.AddAsync(starterMembership, ct);

                memberships = [starterMembership];
                logger.LogInformation("Provisioned starter business for user {UserId}.", user.Id);
            }

            var (accessToken, accessExpiry) = tokenService.CreateAccessToken(user);
            var (refreshRaw, refreshHash, refreshExpiry) = tokenService.CreateRefreshToken();

            await db.RefreshTokens.AddAsync(new RefreshToken
            {
                User = user,
                TokenHash = refreshHash,
                ExpiresAtUtc = refreshExpiry,
                CreatedByIp = HttpContext.Connection.RemoteIpAddress?.ToString(),
            }, ct);
            await db.SaveChangesAsync(ct);

            logger.LogInformation("Google login succeeded for user {UserId} ({Email}).", user.Id, email);

            return Ok(new AuthResponse
            {
                AccessToken = accessToken,
                AccessTokenExpiresAtUtc = accessExpiry,
                RefreshToken = refreshRaw,
                RefreshTokenExpiresAtUtc = refreshExpiry,
                User = new AuthUserDto
                {
                    Id = user.Id,
                    FullName = user.FullName,
                    Email = user.Email,
                    AvatarUrl = user.AvatarUrl,
                    Provider = user.Provider.ToString().ToLowerInvariant(),
                },
                Businesses = memberships.Select(x => new AuthBusinessDto
                {
                    Id = x.BusinessId,
                    Name = x.Business.Name,
                    Role = x.Role.ToString(),
                }).ToList(),
                IsNewUser = isNewUser,
                RequiresBusinessSetup = requiresBusinessSetup,
            });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Google login database error for {Email}.", email);
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                message = "Could not complete Google sign-in. Please try again.",
            });
        }
    }

    [AllowAnonymous]
    [HttpPost("refresh")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<AuthResponse>> Refresh([FromBody] RefreshTokenRequest request, CancellationToken ct)
    {
        var hash = tokenService.HashToken(request.RefreshToken);
        var existing = await db.RefreshTokens
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.TokenHash == hash, ct);

        if (existing is null || existing.IsRevoked || existing.ExpiresAtUtc <= DateTime.UtcNow)
        {
            return Unauthorized(new { message = "Invalid refresh token." });
        }

        existing.RevokedAtUtc = DateTime.UtcNow;

        var memberships = await db.BusinessMemberships
            .Include(x => x.Business)
            .Where(x => x.UserId == existing.UserId)
            .ToListAsync(ct);

        var sessionExpiresAtUtc = existing.ExpiresAtUtc;
        var (accessToken, accessExpiry) = tokenService.CreateAccessToken(existing.User, sessionExpiresAtUtc);
        var (refreshRaw, refreshHash, refreshExpiry) = tokenService.CreateRefreshToken(sessionExpiresAtUtc);

        await db.RefreshTokens.AddAsync(new RefreshToken
        {
            UserId = existing.UserId,
            TokenHash = refreshHash,
            ExpiresAtUtc = refreshExpiry,
            CreatedByIp = HttpContext.Connection.RemoteIpAddress?.ToString(),
        }, ct);

        await db.SaveChangesAsync(ct);

        return Ok(new AuthResponse
        {
            AccessToken = accessToken,
            AccessTokenExpiresAtUtc = accessExpiry,
            RefreshToken = refreshRaw,
            RefreshTokenExpiresAtUtc = refreshExpiry,
            User = new AuthUserDto
            {
                Id = existing.User.Id,
                FullName = existing.User.FullName,
                Email = existing.User.Email,
                AvatarUrl = existing.User.AvatarUrl,
                Provider = existing.User.Provider.ToString().ToLowerInvariant(),
            },
            Businesses = memberships.Select(x => new AuthBusinessDto
            {
                Id = x.BusinessId,
                Name = x.Business.Name,
                Role = x.Role.ToString(),
            }).ToList(),
            IsNewUser = false,
            RequiresBusinessSetup = memberships.Count == 0,
        });
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout([FromBody] RefreshTokenRequest request, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        var hash = tokenService.HashToken(request.RefreshToken);
        // Only revoke tokens that belong to the calling user.
        var refreshToken = await db.RefreshTokens
            .FirstOrDefaultAsync(x => x.TokenHash == hash && x.UserId == userId, ct);
        if (refreshToken is null)
        {
            return NoContent();
        }

        refreshToken.RevokedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<object>> Me(CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();

        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == userId, ct);
        if (user is null)
        {
            return Unauthorized();
        }

        var businesses = await db.BusinessMemberships
            .AsNoTracking()
            .Include(x => x.Business)
            .Where(x => x.UserId == userId)
            .Select(x => new AuthBusinessDto
            {
                Id = x.BusinessId,
                Name = x.Business.Name,
                Role = x.Role.ToString(),
            })
            .ToListAsync(ct);

        return Ok(new
        {
            user = new AuthUserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                AvatarUrl = user.AvatarUrl,
                Provider = user.Provider.ToString().ToLowerInvariant(),
            },
            businesses,
        });
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    private static bool IsPasswordStrong(string password)
    {
        if (password.Length < 8) return false;
        var hasLetter = password.Any(char.IsLetter);
        var hasDigit = password.Any(char.IsDigit);
        return hasLetter && hasDigit;
    }

    private async Task<List<BusinessMembership>> EnsureStarterBusinessAsync(AppUser user, CancellationToken ct)
    {
        var existing = await db.BusinessMemberships
            .Include(x => x.Business)
            .Where(x => x.UserId == user.Id)
            .OrderBy(x => x.Role)
            .ToListAsync(ct);
        if (existing.Count > 0) return existing;

        var starterBusiness = new Business
        {
            Name = $"{user.FullName}'s Garage",
            City = "Colombo",
            District = "Colombo",
        };

        var starterMembership = new BusinessMembership
        {
            User = user,
            Business = starterBusiness,
            Role = BusinessRole.Owner,
        };

        await db.Businesses.AddAsync(starterBusiness, ct);
        await db.BusinessMemberships.AddAsync(starterMembership, ct);
        return [starterMembership];
    }

    private async Task<AuthResponse> CreateAuthResponseAsync(
        AppUser user,
        IReadOnlyList<BusinessMembership> memberships,
        bool isNewUser,
        bool requiresBusinessSetup,
        CancellationToken ct)
    {
        var (accessToken, accessExpiry) = tokenService.CreateAccessToken(user);
        var (refreshRaw, refreshHash, refreshExpiry) = tokenService.CreateRefreshToken();

        await db.RefreshTokens.AddAsync(new RefreshToken
        {
            User = user,
            TokenHash = refreshHash,
            ExpiresAtUtc = refreshExpiry,
            CreatedByIp = HttpContext.Connection.RemoteIpAddress?.ToString(),
        }, ct);

        await db.SaveChangesAsync(ct);

        return new AuthResponse
        {
            AccessToken = accessToken,
            AccessTokenExpiresAtUtc = accessExpiry,
            RefreshToken = refreshRaw,
            RefreshTokenExpiresAtUtc = refreshExpiry,
            User = new AuthUserDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                AvatarUrl = user.AvatarUrl,
                Provider = user.Provider.ToString().ToLowerInvariant(),
            },
            Businesses = memberships.Select(x => new AuthBusinessDto
            {
                Id = x.BusinessId,
                Name = x.Business.Name,
                Role = x.Role.ToString(),
            }).ToList(),
            IsNewUser = isNewUser,
            RequiresBusinessSetup = requiresBusinessSetup,
        };
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public IActionResult DeprecatedLogin() => BadRequest(new
    {
        message = "Email/Facebook login is disabled. Use POST /api/auth/google with Google ID token.",
    });

    [AllowAnonymous]
    [HttpPost("register")]
    public IActionResult DeprecatedRegister() => BadRequest(new
    {
        message = "Manual register is disabled. Use Google sign-in.",
    });
}
