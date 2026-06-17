using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Mercoto.Api.Data;
using Mercoto.Api.Filters;
using Mercoto.Api.Models;
using Mercoto.Api.Services;
using Supabase;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
builder.Services.Configure<GoogleAuthOptions>(builder.Configuration.GetSection(GoogleAuthOptions.SectionName));
builder.Services.Configure<MercotoSupabaseOptions>(builder.Configuration.GetSection(MercotoSupabaseOptions.SectionName));

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();

if (jwtOptions.SigningKey.Length < 32)
{
    throw new InvalidOperationException("Jwt:SigningKey must be at least 32 characters.");
}

if (jwtOptions.SessionHours <= 0)
{
    throw new InvalidOperationException("Jwt:SessionHours must be greater than 0.");
}

if (!builder.Environment.IsDevelopment() &&
    !builder.Environment.IsEnvironment("Testing") &&
    jwtOptions.SigningKey.Contains("change-this", StringComparison.OrdinalIgnoreCase))
{
    throw new InvalidOperationException("Jwt:SigningKey must be set from a secure secret in production.");
}

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidateLifetime = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SigningKey)),
            ClockSkew = TimeSpan.FromSeconds(30),
        };

        // Invalid/expired tokens must not block [AllowAnonymous] endpoints (e.g. public quote links).
        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                context.NoResult();
                return Task.CompletedTask;
            },
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.FallbackPolicy = new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    // Stricter limit for login/register/reset endpoints (brute-force protection).
    options.AddFixedWindowLimiter("auth", limiter =>
    {
        limiter.PermitLimit = 20;
        limiter.Window = TimeSpan.FromMinutes(1);
        limiter.QueueLimit = 0;
        limiter.AutoReplenishment = true;
    });

    // Global limit for every endpoint, partitioned per client IP, so one
    // misbehaving client cannot exhaust the API for everyone else.
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
    {
        var clientKey = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        return RateLimitPartition.GetTokenBucketLimiter(clientKey, _ => new TokenBucketRateLimiterOptions
        {
            TokenLimit = 200,
            TokensPerPeriod = 100,
            ReplenishmentPeriod = TimeSpan.FromSeconds(30),
            QueueLimit = 0,
            AutoReplenishment = true,
        });
    });

    options.OnRejected = (context, _) =>
    {
        context.HttpContext.Response.Headers.RetryAfter = "30";
        return ValueTask.CompletedTask;
    };
});

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");

builder.Services.AddDbContext<AppDbContext>(options =>
{
    if (builder.Environment.IsEnvironment("Testing"))
    {
        options.UseInMemoryDatabase(connectionString);
    }
    else
    {
        options.UseNpgsql(connectionString, npgsql =>
        {
            npgsql.EnableRetryOnFailure(
                maxRetryCount: 3,
                maxRetryDelay: TimeSpan.FromSeconds(8),
                errorCodesToAdd: null);
            npgsql.CommandTimeout(60);
        });
    }
});

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IBusinessAccessService, BusinessAccessService>();
builder.Services.AddScoped<IPasswordHasher<AppUser>, PasswordHasher<AppUser>>();
builder.Services.AddScoped<IMediaDatabaseSyncService, MediaDatabaseSyncService>();

if (builder.Environment.IsEnvironment("Testing"))
{
    builder.Services.AddSingleton<ISupabaseStorageService, NoOpSupabaseStorageService>();
}
else
{
    var supabaseOptions = builder.Configuration
        .GetSection(MercotoSupabaseOptions.SectionName)
        .Get<MercotoSupabaseOptions>() ?? new MercotoSupabaseOptions();

    if (string.IsNullOrWhiteSpace(supabaseOptions.Url) ||
        string.IsNullOrWhiteSpace(supabaseOptions.ServiceRoleKey))
    {
        throw new InvalidOperationException(
            "Supabase:Url and Supabase:ServiceRoleKey must be configured for cloud media storage.");
    }

    builder.Services.AddSingleton<Supabase.Client>(_ =>
    {
        var client = new Client(
            supabaseOptions.Url,
            supabaseOptions.ServiceRoleKey,
            new Supabase.SupabaseOptions
            {
                AutoRefreshToken = false,
                AutoConnectRealtime = false,
            });

        client.InitializeAsync().GetAwaiter().GetResult();
        return client;
    });

    builder.Services.AddScoped<ISupabaseStorageService, SupabaseStorageService>();
}

builder.Services.AddScoped<BusinessMembershipAuthorizationFilter>();

builder.Services
    .AddControllers(options => options.Filters.Add<BusinessMembershipAuthorizationFilter>())
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

if (!app.Environment.IsEnvironment("Testing"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    await SeedData.SeedAsync(db);

    var supabaseOptions = app.Configuration
        .GetSection(MercotoSupabaseOptions.SectionName)
        .Get<MercotoSupabaseOptions>();

    if (supabaseOptions?.Buckets is { Length: > 0 })
    {
        var supabaseClient = scope.ServiceProvider.GetRequiredService<Supabase.Client>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger("SupabaseBucketBootstrap");

        await SupabaseBucketBootstrap.EnsureBucketsAsync(
            supabaseClient,
            supabaseOptions.Buckets,
            logger);
    }
}

app.UseRateLimiter();
app.UseCors("Frontend");

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

public partial class Program { }
