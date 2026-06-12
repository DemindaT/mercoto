using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Mercoto.Api.Data;

namespace Mercoto.Api.Tests;

public sealed class MercotoApiFactory : WebApplicationFactory<Program>
{
    private readonly string _databaseName = $"mercoto-audit-{Guid.NewGuid():N}";
    private bool _seeded;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", _databaseName);
        builder.UseSetting("Jwt:SigningKey", "integration-test-signing-key-32chars-minimum");
    }

    public void EnsureSeeded()
    {
        if (_seeded)
        {
            return;
        }

        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Database.EnsureCreated();
        SeedData.SeedAsync(db).GetAwaiter().GetResult();
        _seeded = true;
    }
}
