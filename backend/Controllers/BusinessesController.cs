using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class BusinessesController(AppDbContext db, IOptions<MercotoSupabaseOptions> supabaseOptions) : ControllerBase
{
    private const string DefaultImageUrl =
        "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80";

    [HttpGet]
    public async Task<ActionResult<IEnumerable<BusinessMarketplaceDto>>> List(
        [FromQuery] string? location,
        [FromQuery] string? category,
        CancellationToken ct) =>
        Ok(await LoadMarketplaceBusinessesAsync(ct));

    [HttpGet("{id}")]
    public async Task<ActionResult<BusinessMarketplaceDto>> GetById(string id, CancellationToken ct)
    {
        var list = await LoadMarketplaceBusinessesAsync(ct);
        var business = list.FirstOrDefault(b => b.Id == id);
        return business is null ? NotFound() : Ok(business);
    }

    [HttpGet("recommended")]
    public async Task<ActionResult<IEnumerable<BusinessMarketplaceDto>>> Recommended(CancellationToken ct) =>
        Ok(await LoadMarketplaceBusinessesAsync(ct));

    private async Task<IReadOnlyList<BusinessMarketplaceDto>> LoadMarketplaceBusinessesAsync(CancellationToken ct)
    {
        var options = supabaseOptions.Value;
        var businesses = await db.Businesses.AsNoTracking().ToListAsync(ct);
        if (businesses.Count == 0)
        {
            return SeedData.RecommendedBusinesses
                .Select(static b => new BusinessMarketplaceDto
                {
                    Id = b.Id,
                    Name = b.Name,
                    Rating = b.Rating,
                    ReviewCount = b.ReviewCount,
                    Location = b.Location,
                    ImageUrl = b.ImageUrl,
                    PhotoUrls = [b.ImageUrl],
                })
                .ToList();
        }

        return businesses
            .Select(b =>
            {
                var photos = MediaUrlHelper.NormalizePhotoUrls(
                    BusinessMappingExtensions.DeserializeIncludes(b.PhotoUrlsJson),
                    options);

                var imageUrl = photos.FirstOrDefault() ?? DefaultImageUrl;

                return new BusinessMarketplaceDto
                {
                    Id = b.Id.ToString(),
                    Name = b.Name,
                    Rating = 4.9,
                    ReviewCount = 120,
                    Location = string.IsNullOrWhiteSpace(b.District) ? b.City : $"{b.District}, {b.City}",
                    ImageUrl = imageUrl,
                    PhotoUrls = photos.Count > 0 ? photos : [imageUrl],
                };
            })
            .ToList();
    }
}
