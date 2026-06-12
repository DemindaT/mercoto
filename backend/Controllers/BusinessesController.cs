using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Mercoto.Api.Data;
using Mercoto.Api.Models;

namespace Mercoto.Api.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/[controller]")]
public class BusinessesController : ControllerBase
{
    [HttpGet]
    public ActionResult<IEnumerable<BusinessSummaryDto>> List(
        [FromQuery] string? location,
        [FromQuery] string? category) =>
        Ok(SeedData.RecommendedBusinesses);

    [HttpGet("{id}")]
    public ActionResult<BusinessSummaryDto> GetById(string id)
    {
        var business = SeedData.RecommendedBusinesses.FirstOrDefault(b => b.Id == id);
        return business is null ? NotFound() : Ok(business);
    }

    [HttpGet("recommended")]
    public ActionResult<IEnumerable<BusinessSummaryDto>> Recommended() =>
        Ok(SeedData.RecommendedBusinesses);
}
