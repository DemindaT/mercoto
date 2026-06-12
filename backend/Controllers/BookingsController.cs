using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Mercoto.Api.Models;

namespace Mercoto.Api.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/[controller]")]
public class BookingsController : ControllerBase
{
    [HttpGet]
    public ActionResult<StubResponse> List() =>
        Ok(new StubResponse("Bookings list not implemented.", "bookings", DateTime.UtcNow));

    [HttpPost]
    public ActionResult<StubResponse> Create() =>
        StatusCode(StatusCodes.Status501NotImplemented,
            new StubResponse("Create booking not implemented.", "bookings", DateTime.UtcNow));

    [HttpGet("{id}")]
    public ActionResult<StubResponse> GetById(string id) =>
        Ok(new StubResponse($"Booking {id} placeholder.", "bookings", DateTime.UtcNow));
}
