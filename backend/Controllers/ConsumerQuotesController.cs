using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/quotes")]
public sealed class ConsumerQuotesController(AppDbContext db) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<QuoteDto>> Submit(
        [FromBody] SubmitConsumerQuoteRequest request,
        CancellationToken ct)
    {
        var businessExists = await db.Businesses
            .AsNoTracking()
            .AnyAsync(x => x.Id == request.BusinessId, ct);

        if (!businessExists)
        {
            return NotFound(new { message = "Business not found." });
        }

        var photoUrls = request.PhotoUrls
            .Where(url => url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var quote = new BusinessQuote
        {
            BusinessId = request.BusinessId,
            VehicleLabel = request.VehicleLabel.Trim(),
            Description = request.Description.Trim(),
            PhotoUrlsJson = BusinessMappingExtensions.SerializeIncludes(photoUrls),
            Status = QuoteStatus.Pending,
        };

        await db.Quotes.AddAsync(quote, ct);

        await db.Notifications.AddAsync(new BusinessNotification
        {
            BusinessId = request.BusinessId,
            Type = "quote",
            Title = "New quote request",
            Body = quote.Description.Length > 140 ? quote.Description[..140] + "…" : quote.Description,
            LinkPath = "/business/dashboard/quotes",
        }, ct);

        await db.SaveChangesAsync(ct);

        var hydrated = await db.Quotes
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.LineItems)
            .FirstAsync(x => x.Id == quote.Id, ct);

        return StatusCode(StatusCodes.Status201Created, hydrated.ToDto());
    }
}
