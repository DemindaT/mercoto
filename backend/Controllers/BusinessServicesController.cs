using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/services")]
public class BusinessServicesController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServiceDto>>> List(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var services = await db.Services
            .AsNoTracking()
            .Where(x => x.BusinessId == businessId)
            .OrderBy(x => x.Name)
            .ToListAsync(ct);

        return Ok(services.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<ServiceDto>> Create(Guid businessId, [FromBody] UpsertServiceRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        if (request.PriceMin.HasValue && request.PriceMax.HasValue && request.PriceMin > request.PriceMax)
        {
            return ValidationProblem("PriceMin cannot be greater than PriceMax.");
        }

        if (request.CategoryId.HasValue)
        {
            var categoryExists = await db.ServiceCategories.AnyAsync(x =>
                x.Id == request.CategoryId.Value && x.BusinessId == businessId, ct);
            if (!categoryExists)
            {
                return ValidationProblem("CategoryId is invalid for this business.");
            }
        }

        var service = new BusinessService
        {
            BusinessId = businessId,
            Name = request.Name.Trim(),
            CategoryId = request.CategoryId,
            DurationMin = request.DurationMin,
            PriceMin = request.PriceMin,
            PriceMax = request.PriceMax,
            IncludesJson = BusinessMappingExtensions.SerializeIncludes(request.Includes),
        };

        await db.Services.AddAsync(service, ct);
        await db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { businessId, id = service.Id }, service.ToDto());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ServiceDto>> GetById(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var service = await db.Services
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        return service is null ? NotFound() : Ok(service.ToDto());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ServiceDto>> Update(Guid businessId, Guid id, [FromBody] UpsertServiceRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var service = await db.Services.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (service is null)
        {
            return NotFound();
        }

        if (request.PriceMin.HasValue && request.PriceMax.HasValue && request.PriceMin > request.PriceMax)
        {
            return ValidationProblem("PriceMin cannot be greater than PriceMax.");
        }

        if (request.CategoryId.HasValue)
        {
            var categoryExists = await db.ServiceCategories.AnyAsync(x =>
                x.Id == request.CategoryId.Value && x.BusinessId == businessId, ct);
            if (!categoryExists)
            {
                return ValidationProblem("CategoryId is invalid for this business.");
            }
        }

        service.Name = request.Name.Trim();
        service.CategoryId = request.CategoryId;
        service.DurationMin = request.DurationMin;
        service.PriceMin = request.PriceMin;
        service.PriceMax = request.PriceMax;
        service.IncludesJson = BusinessMappingExtensions.SerializeIncludes(request.Includes);

        await db.SaveChangesAsync(ct);
        return Ok(service.ToDto());
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var service = await db.Services.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (service is null)
        {
            return NotFound();
        }

        db.Services.Remove(service);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<ServiceCategoryDto>>> Categories(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var categories = await db.ServiceCategories
            .AsNoTracking()
            .Where(x => x.BusinessId == businessId)
            .OrderBy(x => x.Name)
            .ToListAsync(ct);

        return Ok(categories.Select(x => x.ToDto()));
    }

    [HttpPost("categories")]
    public async Task<ActionResult<ServiceCategoryDto>> CreateCategory(Guid businessId, [FromBody] CreateCategoryRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var name = request.Name.Trim();
        var baseSlug = BusinessMappingExtensions.Slugify(name);
        if (string.IsNullOrWhiteSpace(baseSlug))
        {
            return ValidationProblem("Invalid category name.");
        }

        var slug = baseSlug;
        var suffix = 2;
        while (await db.ServiceCategories.AnyAsync(x => x.BusinessId == businessId && x.Slug == slug, ct))
        {
            slug = $"{baseSlug}-{suffix}";
            suffix++;
        }

        var category = new BusinessServiceCategory
        {
            BusinessId = businessId,
            Name = name,
            Slug = slug,
        };

        await db.ServiceCategories.AddAsync(category, ct);
        await db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(Categories), new { businessId }, category.ToDto());
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }

    private ActionResult ValidationProblem(string detail)
    {
        ModelState.AddModelError("validation", detail);
        return ValidationProblem(ModelState);
    }
}
