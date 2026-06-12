using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/chat")]
public class BusinessChatController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet("threads")]
    public async Task<ActionResult<IEnumerable<ChatThreadDto>>> ListThreads(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var threads = await db.ChatThreads
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Messages.OrderBy(m => m.SentAtUtc))
            .Where(x => x.BusinessId == businessId)
            .OrderByDescending(x => x.UpdatedAtUtc)
            .ToListAsync(ct);

        return Ok(threads.Select(x => x.ToDto()));
    }

    [HttpPost("threads")]
    public async Task<ActionResult<ChatThreadDto>> CreateThread(Guid businessId, [FromBody] CreateChatThreadRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var client = await db.Clients
            .AsNoTracking()
            .Include(x => x.Vehicles)
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == request.ClientId, ct);
        if (client is null)
        {
            ModelState.AddModelError("validation", "ClientId is invalid for this business.");
            return ValidationProblem(ModelState);
        }

        var existing = await db.ChatThreads
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Messages.OrderBy(m => m.SentAtUtc))
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.ClientId == request.ClientId, ct);
        if (existing is not null)
        {
            return Ok(existing.ToDto());
        }

        var vehicle = client.Vehicles.FirstOrDefault();
        var thread = new BusinessChatThread
        {
            BusinessId = businessId,
            ClientId = client.Id,
            ClientName = client.Name,
            VehicleLabel = vehicle is null
                ? string.Empty
                : $"{vehicle.Make} {vehicle.Model} · {vehicle.Registration}".Trim(),
        };

        await db.ChatThreads.AddAsync(thread, ct);
        await db.SaveChangesAsync(ct);

        var hydrated = await db.ChatThreads
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Messages)
            .FirstAsync(x => x.Id == thread.Id, ct);
        return CreatedAtAction(nameof(ListThreads), new { businessId }, hydrated.ToDto());
    }

    [HttpGet("threads/{threadId:guid}/messages")]
    public async Task<ActionResult<IEnumerable<ChatMessageDto>>> ListMessages(Guid businessId, Guid threadId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var exists = await db.ChatThreads.AnyAsync(x => x.BusinessId == businessId && x.Id == threadId, ct);
        if (!exists)
        {
            return NotFound();
        }

        var messages = await db.ChatMessages
            .AsNoTracking()
            .Where(x => x.ThreadId == threadId)
            .OrderBy(x => x.SentAtUtc)
            .ToListAsync(ct);

        return Ok(messages.Select(x => x.ToDto()));
    }

    [HttpPost("threads/{threadId:guid}/messages")]
    public async Task<ActionResult<ChatMessageDto>> SendMessage(Guid businessId, Guid threadId, [FromBody] SendChatMessageRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var thread = await db.ChatThreads
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == threadId, ct);
        if (thread is null)
        {
            return NotFound();
        }

        var text = request.Text.Trim();
        if (string.IsNullOrEmpty(text))
        {
            ModelState.AddModelError("validation", "Message text is required.");
            return ValidationProblem(ModelState);
        }

        var sender = string.Equals(request.Sender, "client", StringComparison.OrdinalIgnoreCase)
            ? ChatSenderType.Client
            : ChatSenderType.Business;

        var message = new BusinessChatMessage
        {
            ThreadId = thread.Id,
            Sender = sender,
            Text = text,
            IsReadByBusiness = sender == ChatSenderType.Business,
        };

        thread.UpdatedAtUtc = DateTime.UtcNow;
        await db.ChatMessages.AddAsync(message, ct);

        if (sender == ChatSenderType.Client)
        {
            await db.Notifications.AddAsync(new BusinessNotification
            {
                BusinessId = businessId,
                Type = "chat",
                Title = $"New message from {thread.ClientName}",
                Body = text.Length > 140 ? text[..140] + "…" : text,
                LinkPath = "/business/dashboard/messages",
            }, ct);
        }

        await db.SaveChangesAsync(ct);
        return Ok(message.ToDto());
    }

    [HttpPatch("threads/{threadId:guid}/read")]
    public async Task<IActionResult> MarkRead(Guid businessId, Guid threadId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var exists = await db.ChatThreads.AnyAsync(x => x.BusinessId == businessId && x.Id == threadId, ct);
        if (!exists)
        {
            return NotFound();
        }

        await db.ChatMessages
            .Where(x => x.ThreadId == threadId && !x.IsReadByBusiness)
            .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.IsReadByBusiness, true), ct);

        return NoContent();
    }

    [HttpDelete("threads/{threadId:guid}")]
    public async Task<IActionResult> DeleteThread(Guid businessId, Guid threadId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var thread = await db.ChatThreads
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == threadId, ct);
        if (thread is null)
        {
            return NotFound();
        }

        db.ChatThreads.Remove(thread);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }
}
