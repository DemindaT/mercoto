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
[Route("api/business")]
public class BusinessAccountsController(AppDbContext db, IOptions<MercotoSupabaseOptions> supabaseOptions) : ControllerBase
{
    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<object>>> MyBusinesses(CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        var businesses = await db.BusinessMemberships
            .AsNoTracking()
            .Include(x => x.Business)
            .Where(x => x.UserId == userId)
            .Select(x => new
            {
                id = x.BusinessId,
                name = x.Business.Name,
                role = x.Role.ToString(),
                address = x.Business.Address,
                city = x.Business.City,
                district = x.Business.District,
                phone = x.Business.Phone,
                googleMapsUrl = x.Business.GoogleMapsUrl,
                primaryCategoryId = x.Business.PrimaryCategory,
                photoUrlsJson = x.Business.PhotoUrlsJson,
                logoUrl = x.Business.LogoUrl,
            })
            .ToListAsync(ct);

        return Ok(businesses.Select(x => new
        {
            x.id,
            x.name,
            x.role,
            x.address,
            x.city,
            x.district,
            x.phone,
            x.googleMapsUrl,
            x.primaryCategoryId,
            photoUrls = MediaUrlHelper.NormalizePhotoUrls(
                BusinessMappingExtensions.DeserializeIncludes(x.photoUrlsJson),
                supabaseOptions.Value),
            logoUrl = MediaUrlHelper.ResolveBrandLogoUrl(x.logoUrl, supabaseOptions.Value),
        }));
    }

}
