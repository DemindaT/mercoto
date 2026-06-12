using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Mercoto.Api.Models;

namespace Mercoto.Api.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/[controller]")]
public class ServicesController : ControllerBase
{
    [HttpGet]
    public ActionResult<StubResponse> List([FromQuery] string? category) =>
        Ok(new StubResponse("Service catalog not implemented.", "services", DateTime.UtcNow));

    [HttpGet("categories")]
    public ActionResult<IEnumerable<string>> Categories() =>
        Ok(new[]
        {
            "Offers", "Painting", "Repairs", "Modifications", "Special Offers",
            "Detailing & Wash", "General Service", "Engine Tuning", "Tyres & Wheels",
        });
}
