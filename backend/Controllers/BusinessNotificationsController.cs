using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/notifications")]
public class BusinessNotificationsController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<NotificationDto>>> List(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var notifications = await db.Notifications
            .AsNoTracking()
            .Where(x => x.BusinessId == businessId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .Take(50)
            .ToListAsync(ct);

        return Ok(notifications.Select(x => x.ToDto()));
    }

    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkRead(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var updated = await db.Notifications
            .Where(x => x.BusinessId == businessId && x.Id == id)
            .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.IsRead, true), ct);

        return updated == 0 ? NotFound() : NoContent();
    }

    [HttpPatch("read-all")]
    public async Task<IActionResult> MarkAllRead(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        await db.Notifications
            .Where(x => x.BusinessId == businessId && !x.IsRead)
            .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.IsRead, true), ct);

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var deleted = await db.Notifications
            .Where(x => x.BusinessId == businessId && x.Id == id)
            .ExecuteDeleteAsync(ct);

        return deleted == 0 ? NotFound() : NoContent();
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }
}
