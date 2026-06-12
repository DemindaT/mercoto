using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business")]
public class BusinessAccountsController(AppDbContext db) : ControllerBase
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
            photoUrls = BusinessMappingExtensions.DeserializeIncludes(x.photoUrlsJson),
        }));
    }

    [HttpGet("{businessId:guid}/team")]
    public async Task<ActionResult<IEnumerable<object>>> Team(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        var hasAccess = await db.BusinessMemberships
            .AnyAsync(x => x.BusinessId == businessId && x.UserId == userId, ct);
        if (!hasAccess)
        {
            return Forbid();
        }

        var members = await db.BusinessMemberships
            .AsNoTracking()
            .Include(x => x.User)
            .Where(x => x.BusinessId == businessId)
            .OrderBy(x => x.Role)
            .ThenBy(x => x.User.FullName)
            .Select(x => new
            {
                id = x.UserId,
                name = x.User.FullName,
                role = x.Role.ToString(),
            })
            .ToListAsync(ct);

        return Ok(members);
    }
}
