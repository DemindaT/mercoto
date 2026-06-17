using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

public sealed class UpdateBusinessProfileRequest
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(300)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(120)]
    public string City { get; set; } = string.Empty;

    [MaxLength(120)]
    public string District { get; set; } = string.Empty;

    [MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(1024)]
    public string? GoogleMapsUrl { get; set; }

    [MaxLength(300)]
    public string? Website { get; set; }

    [MaxLength(60)]
    public string? PrimaryCategoryId { get; set; }

    public List<string>? RelatedCategoryIds { get; set; }

    public List<string>? PhotoUrls { get; set; }

    [MaxLength(2048)]
    public string? LogoUrl { get; set; }

    public List<OpeningHoursDayDto>? OpeningHours { get; set; }
}

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/profile")]
public class BusinessProfileController(
    AppDbContext db,
    IBusinessAccessService accessService,
    IOptions<MercotoSupabaseOptions> supabaseOptions) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<object>> Get(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var business = await db.Businesses
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == businessId, ct);

        if (business is null)
        {
            return NotFound();
        }

        return Ok(new
        {
            id = business.Id,
            name = business.Name,
            address = business.Address,
            city = business.City,
            district = business.District,
            phone = business.Phone,
            googleMapsUrl = business.GoogleMapsUrl,
            website = business.Website,
            primaryCategoryId = business.PrimaryCategory,
            relatedCategoryIds = BusinessMappingExtensions.DeserializeIncludes(business.RelatedCategoriesJson),
            photoUrls = MediaUrlHelper.NormalizePhotoUrls(
                BusinessMappingExtensions.DeserializeIncludes(business.PhotoUrlsJson),
                supabaseOptions.Value),
            logoUrl = MediaUrlHelper.ResolveBrandLogoUrl(business.LogoUrl, supabaseOptions.Value),
            openingHours = OpeningHoursSerializer.Deserialize(business.OpeningHoursJson),
            serviceBayCount = business.ServiceBayCount,
            createdAtUtc = business.CreatedAtUtc,
        });
    }

    [HttpPatch("settings")]
    public async Task<IActionResult> UpdateSettings(Guid businessId, [FromBody] UpdateBusinessSettingsRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, ct);
        if (business is null)
        {
            return NotFound();
        }

        business.ServiceBayCount = request.ServiceBayCount;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPut]
    public async Task<ActionResult<object>> Update(Guid businessId, [FromBody] UpdateBusinessProfileRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var business = await db.Businesses.FirstOrDefaultAsync(x => x.Id == businessId, ct);
        if (business is null)
        {
            return NotFound();
        }

        business.Name = request.Name.Trim();
        business.Address = request.Address.Trim();
        business.City = request.City.Trim();
        business.District = request.District.Trim();
        business.Phone = request.Phone.Trim();
        business.GoogleMapsUrl = request.GoogleMapsUrl?.Trim();
        if (request.Website is not null)
        {
            business.Website = request.Website.Trim();
        }
        if (request.PrimaryCategoryId is not null)
        {
            business.PrimaryCategory = request.PrimaryCategoryId.Trim();
        }
        if (request.RelatedCategoryIds is not null)
        {
            business.RelatedCategoriesJson =
                BusinessMappingExtensions.SerializeIncludes(request.RelatedCategoryIds);
        }
        if (request.PhotoUrls is not null)
        {
            business.PhotoUrlsJson =
                BusinessMappingExtensions.SerializeIncludes(request.PhotoUrls);
        }
        if (request.LogoUrl is not null)
        {
            business.LogoUrl = string.IsNullOrWhiteSpace(request.LogoUrl)
                ? null
                : MediaUrlHelper.NormalizePublicUrl(request.LogoUrl.Trim(), supabaseOptions.Value);
        }
        if (request.OpeningHours is not null)
        {
            business.OpeningHoursJson = OpeningHoursSerializer.Serialize(request.OpeningHours);
        }

        await db.SaveChangesAsync(ct);
        return Ok(new
        {
            id = business.Id,
            name = business.Name,
            address = business.Address,
            city = business.City,
            district = business.District,
            phone = business.Phone,
            googleMapsUrl = business.GoogleMapsUrl,
            website = business.Website,
            primaryCategoryId = business.PrimaryCategory,
            relatedCategoryIds = BusinessMappingExtensions.DeserializeIncludes(business.RelatedCategoriesJson),
            photoUrls = MediaUrlHelper.NormalizePhotoUrls(
                BusinessMappingExtensions.DeserializeIncludes(business.PhotoUrlsJson),
                supabaseOptions.Value),
            logoUrl = MediaUrlHelper.ResolveBrandLogoUrl(business.LogoUrl, supabaseOptions.Value),
            openingHours = OpeningHoursSerializer.Deserialize(business.OpeningHoursJson),
            serviceBayCount = business.ServiceBayCount,
        });
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }
}
