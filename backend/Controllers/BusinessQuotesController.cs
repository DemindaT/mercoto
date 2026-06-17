using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/quotes")]
public class BusinessQuotesController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<QuoteDto>>> List(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var quotes = await db.Quotes
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.LineItems)
            .Where(x => x.BusinessId == businessId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ToListAsync(ct);

        return Ok(quotes.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<QuoteDto>> Create(Guid businessId, [FromBody] UpsertQuoteRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        if (!await IsValidClient(businessId, request.ClientId, ct))
        {
            return ValidationProblem("ClientId is invalid for this business.");
        }

        var quote = new BusinessQuote
        {
            BusinessId = businessId,
            ClientId = request.ClientId,
            VehicleLabel = request.VehicleLabel.Trim(),
            Description = request.Description.Trim(),
            BidAmount = request.BidAmount,
            EstimateMin = request.EstimateMin,
            EstimateMax = request.EstimateMax,
            Status = request.MarkAsSent ? QuoteStatus.Sent : QuoteStatus.Pending,
            PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(request.PhotoUrls),
            DigitalQuoteJson = BusinessMappingExtensions.SerializeDigitalQuote(request.DigitalQuote),
            LineItems = request.LineItems.Select(item => new BusinessQuoteLineItem
            {
                Description = item.Description.Trim(),
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
            }).ToList(),
        };

        await db.Quotes.AddAsync(quote, ct);

        if (request.NotifyInbox)
        {
            await db.Notifications.AddAsync(new BusinessNotification
            {
                BusinessId = businessId,
                Type = "quote",
                Title = "New quote request",
                Body = quote.Description.Length > 140 ? quote.Description[..140] + "…" : quote.Description,
                LinkPath = "/business/dashboard/quotes",
            }, ct);
        }

        await db.SaveChangesAsync(ct);

        var hydrated = await db.Quotes
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.LineItems)
            .FirstAsync(x => x.Id == quote.Id, ct);

        return CreatedAtAction(nameof(GetById), new { businessId, id = quote.Id }, hydrated.ToDto());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<QuoteDto>> GetById(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var quote = await db.Quotes
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.LineItems)
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);

        return quote is null ? NotFound() : Ok(quote.ToDto());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<QuoteDto>> Update(Guid businessId, Guid id, [FromBody] UpsertQuoteRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var quote = await db.Quotes
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (quote is null)
        {
            return NotFound();
        }

        if (!await IsValidClient(businessId, request.ClientId, ct))
        {
            return ValidationProblem("ClientId is invalid for this business.");
        }

        quote.ClientId = request.ClientId;
        quote.VehicleLabel = request.VehicleLabel.Trim();
        quote.Description = request.Description.Trim();
        quote.BidAmount = request.BidAmount;
        quote.EstimateMin = request.EstimateMin;
        quote.EstimateMax = request.EstimateMax;
        quote.PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(request.PhotoUrls);
        quote.DigitalQuoteJson = BusinessMappingExtensions.SerializeDigitalQuote(request.DigitalQuote);
        quote.UpdatedAtUtc = DateTime.UtcNow;

        if (request.MarkAsSent && quote.Status is QuoteStatus.Pending)
        {
            quote.Status = QuoteStatus.Sent;
        }

        await db.QuoteLineItems
            .Where(x => x.QuoteId == quote.Id)
            .ExecuteDeleteAsync(ct);

        var lineItems = request.LineItems
            .Select(item => new BusinessQuoteLineItem
            {
                QuoteId = quote.Id,
                Description = item.Description.Trim(),
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
            })
            .ToList();

        if (lineItems.Count > 0)
        {
            await db.QuoteLineItems.AddRangeAsync(lineItems, ct);
        }

        await db.SaveChangesAsync(ct);

        var hydrated = await db.Quotes
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.LineItems)
            .FirstAsync(x => x.Id == quote.Id, ct);
        return Ok(hydrated.ToDto());
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid businessId, Guid id, [FromBody] UpdateQuoteStatusRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var quote = await db.Quotes.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (quote is null)
        {
            return NotFound();
        }

        if (!Enum.TryParse<QuoteStatus>(request.Status, true, out var status))
        {
            return ValidationProblem("Invalid quote status.");
        }

        quote.Status = status;
        quote.UpdatedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var quote = await db.Quotes.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (quote is null)
        {
            return NotFound();
        }

        db.Quotes.Remove(quote);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }

    /// <summary>Referenced clients must belong to the same business (prevents cross-tenant reads).</summary>
    private async Task<bool> IsValidClient(Guid businessId, Guid? clientId, CancellationToken ct)
    {
        if (!clientId.HasValue) return true;
        return await db.Clients.AnyAsync(x => x.BusinessId == businessId && x.Id == clientId.Value, ct);
    }

    private ActionResult ValidationProblem(string detail)
    {
        ModelState.AddModelError("validation", detail);
        return ValidationProblem(ModelState);
    }
}
