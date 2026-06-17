using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Mercoto.Api.Data;
using Xunit;

namespace Mercoto.Api.Tests;

public sealed class SecurityAuditTests : IClassFixture<MercotoApiFactory>
{
    private readonly MercotoApiFactory _factory;
    private readonly HttpClient _client;

    public SecurityAuditTests(MercotoApiFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
        factory.EnsureSeeded();
    }

    [Fact]
    public async Task Health_IsPublic_AndReturnsHealthy()
    {
        var response = await _client.GetAsync("/api/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("healthy", body.GetProperty("status").GetString());
    }

    [Fact]
    public async Task PublicQuotes_IsAnonymous_ForSentQuotes()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var owner = await db.Users.FirstAsync(x => x.Email == "owner@mercoto.dev");
        var businessId = await db.BusinessMemberships
            .Where(x => x.UserId == owner.Id)
            .Select(x => x.BusinessId)
            .FirstAsync();

        var devResponse = await _client.PostAsync("/api/auth/dev-token", null);
        Assert.Equal(HttpStatusCode.OK, devResponse.StatusCode);
        var auth = await devResponse.Content.ReadFromJsonAsync<JsonElement>();
        var token = auth.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("Dev token response missing accessToken.");

        using var createRequest = new HttpRequestMessage(HttpMethod.Post, $"/api/business/{businessId}/quotes")
        {
            Content = JsonContent.Create(new
            {
                vehicleLabel = "Toyota Axio · TEST-1234",
                description = "Public link test quote",
                bidAmount = 25000m,
                lineItems = new[]
                {
                    new { description = "Labour", quantity = 1m, unitPrice = 25000m },
                },
                markAsSent = true,
                notifyInbox = false,
            }),
        };
        createRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var createResponse = await _client.SendAsync(createRequest);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var created = await createResponse.Content.ReadFromJsonAsync<JsonElement>();
        var quoteId = created.GetProperty("id").GetGuid();

        var publicResponse = await _client.GetAsync($"/api/public/quotes/{quoteId}");

        Assert.Equal(HttpStatusCode.OK, publicResponse.StatusCode);
        var publicBody = await publicResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Toyota Axio · TEST-1234", publicBody.GetProperty("vehicleLabel").GetString());
        Assert.True(publicBody.TryGetProperty("businessAddress", out var address));
        Assert.False(string.IsNullOrWhiteSpace(address.GetString()));
        Assert.True(publicBody.TryGetProperty("businessPhone", out var phone));
        Assert.False(string.IsNullOrWhiteSpace(phone.GetString()));
        Assert.True(publicBody.TryGetProperty("createdAtUtc", out _));
    }

    [Fact]
    public async Task PublicQuotes_ReturnsNotFound_ForPendingQuotes()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var pendingQuoteId = await db.Quotes
            .Where(x => x.Status == Mercoto.Api.Models.QuoteStatus.Pending)
            .Select(x => x.Id)
            .FirstAsync();

        var response = await _client.GetAsync($"/api/public/quotes/{pendingQuoteId}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Businesses_List_RequiresAuthentication()
    {
        var response = await _client.GetAsync("/api/businesses");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData("/clients")]
    [InlineData("/quotes")]
    [InlineData("/appointments")]
    [InlineData("/services")]
    [InlineData("/services/categories")]
    [InlineData("/notifications")]
    [InlineData("/chat/threads")]
    [InlineData("/reports/sales")]
    [InlineData("/reports/appointments")]
    [InlineData("/profile")]
    [InlineData("/dashboard/overview")]
    [InlineData("/team")]
    public async Task BusinessScopedEndpoints_ForbidCrossTenantAccess(string suffix)
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var seedBusinessId = await db.Businesses.Select(x => x.Id).FirstAsync();
        var token = await RegisterOutsiderTokenAsync();

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/business/{seedBusinessId}{suffix}");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Media_Upload_RequiresAuthentication()
    {
        var response = await _client.PostAsync("/api/media/upload", null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task ConsumerQuotes_Submit_RequiresAuthentication()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var businessId = await db.Businesses.Select(x => x.Id).FirstAsync();

        var response = await _client.PostAsJsonAsync("/api/quotes", new
        {
            businessId,
            vehicleLabel = "Test",
            description = "Test quote",
            photoUrls = Array.Empty<string>(),
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task BusinessClients_RequiresAuthentication()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var businessId = await db.Businesses.Select(x => x.Id).FirstAsync();

        var response = await _client.GetAsync($"/api/business/{businessId}/clients");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task BusinessClients_ForbidsCrossTenantAccess()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var seedBusinessId = await db.Businesses.Select(x => x.Id).FirstAsync();

        var email = $"outsider-{Guid.NewGuid():N}@mercoto.test";
        var register = await _client.PostAsJsonAsync("/api/auth/register-email", new
        {
            fullName = "Outsider",
            email,
            password = "AuditPass1",
        });
        Assert.Equal(HttpStatusCode.OK, register.StatusCode);

        var body = await register.Content.ReadFromJsonAsync<JsonElement>();
        var token = body.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("Register response missing accessToken.");

        using var request = new HttpRequestMessage(HttpMethod.Get, $"/api/business/{seedBusinessId}/clients");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task BusinessClients_AllowsMemberAccess()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var owner = await db.Users.FirstAsync(x => x.Email == "owner@mercoto.dev");
        var businessId = await db.BusinessMemberships
            .Where(x => x.UserId == owner.Id)
            .Select(x => x.BusinessId)
            .FirstAsync();

        var devResponse = await _client.PostAsync("/api/auth/dev-token", null);
        Assert.Equal(HttpStatusCode.OK, devResponse.StatusCode);
        var auth = await devResponse.Content.ReadFromJsonAsync<JsonElement>();
        var token = auth.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("Dev token response missing accessToken.");

        using var request = new HttpRequestMessage(HttpMethod.Get, $"/api/business/{businessId}/clients");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task RegisterEmail_PersistsUser()
    {
        var email = $"audit-{Guid.NewGuid():N}@mercoto.test";
        var response = await _client.PostAsJsonAsync("/api/auth/register-email", new
        {
            fullName = "Audit User",
            email,
            password = "AuditPass1",
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var saved = await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Email == email);

        Assert.NotNull(saved);
        Assert.False(string.IsNullOrWhiteSpace(saved.PasswordHash));
    }

    [Fact]
    public async Task Bookings_Create_RequiresAuthentication()
    {
        var response = await _client.PostAsync("/api/bookings", null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Services_List_RequiresAuthentication()
    {
        var response = await _client.GetAsync("/api/services");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task BusinessProfile_ForbidsCrossTenantAccess()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var seedBusinessId = await db.Businesses.Select(x => x.Id).FirstAsync();

        var email = $"profile-outsider-{Guid.NewGuid():N}@mercoto.test";
        var register = await _client.PostAsJsonAsync("/api/auth/register-email", new
        {
            fullName = "Profile Outsider",
            email,
            password = "AuditPass1",
        });
        Assert.Equal(HttpStatusCode.OK, register.StatusCode);

        var body = await register.Content.ReadFromJsonAsync<JsonElement>();
        var token = body.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("Register response missing accessToken.");

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/business/{seedBusinessId}/profile");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task BusinessDashboard_ForbidsCrossTenantAccess()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var seedBusinessId = await db.Businesses.Select(x => x.Id).FirstAsync();

        var email = $"dashboard-outsider-{Guid.NewGuid():N}@mercoto.test";
        var register = await _client.PostAsJsonAsync("/api/auth/register-email", new
        {
            fullName = "Dashboard Outsider",
            email,
            password = "AuditPass1",
        });
        Assert.Equal(HttpStatusCode.OK, register.StatusCode);

        var body = await register.Content.ReadFromJsonAsync<JsonElement>();
        var token = body.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("Register response missing accessToken.");

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/business/{seedBusinessId}/dashboard/overview");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    private async Task<string> RegisterOutsiderTokenAsync()
    {
        var email = $"outsider-{Guid.NewGuid():N}@mercoto.test";
        var register = await _client.PostAsJsonAsync("/api/auth/register-email", new
        {
            fullName = "Outsider",
            email,
            password = "AuditPass1",
        });
        Assert.Equal(HttpStatusCode.OK, register.StatusCode);

        var body = await register.Content.ReadFromJsonAsync<JsonElement>();
        return body.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("Register response missing accessToken.");
    }
}
