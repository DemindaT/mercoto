using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/public/quotes")]
public class PublicQuotesController(
    AppDbContext db,
    IOptions<MercotoSupabaseOptions> supabaseOptions) : ControllerBase
{
    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<ActionResult<PublicQuoteDto>> Get(Guid id, CancellationToken ct)
    {
        var quote = await db.Quotes
            .AsNoTracking()
            .Include(x => x.Business)
            .Include(x => x.Client)
            .Include(x => x.LineItems)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (quote is null)
        {
            return NotFound();
        }

        if (quote.Status is QuoteStatus.Pending or QuoteStatus.Closed)
        {
            return NotFound();
        }

        var business = quote.Business;
        var storageOptions = supabaseOptions.Value;
        var digital = BusinessMappingExtensions.DeserializeDigitalQuote(quote.DigitalQuoteJson);
        var businessPhotos = BusinessMappingExtensions.DeserializeIncludes(business.PhotoUrlsJson);

        var logoUrl =
            MediaUrlHelper.ResolveBrandLogoUrl(digital?.BusinessLogoUrl, storageOptions) ??
            MediaUrlHelper.ResolveBrandLogoUrl(business.LogoUrl, storageOptions) ??
            MediaUrlHelper.ResolveBrandLogoFromPhotos(businessPhotos, storageOptions);

        var address = FirstNonEmpty(digital?.BusinessAddress, business.Address);
        var city = FirstNonEmpty(digital?.BusinessCity, business.City);
        var district = FirstNonEmpty(digital?.BusinessDistrict, business.District);
        var phone = FirstNonEmpty(digital?.BusinessPhone, business.Phone);
        var website = FirstNonEmpty(digital?.BusinessWebsite, business.Website);

        return Ok(new PublicQuoteDto
        {
            Id = quote.Id,
            BusinessName = business.Name,
            BusinessLogoUrl = logoUrl,
            BusinessAddress = address,
            BusinessCity = city,
            BusinessDistrict = district,
            BusinessPhone = phone,
            BusinessWebsite = website,
            ClientName = quote.Client?.Name,
            VehicleLabel = quote.VehicleLabel,
            Description = quote.Description,
            BidAmount = quote.BidAmount,
            CreatedAtUtc = quote.CreatedAtUtc,
            UpdatedAtUtc = quote.UpdatedAtUtc,
            DigitalQuote = digital,
            LineItems = quote.LineItems.Select(item => new QuoteLineItemDto
            {
                Id = item.Id,
                Description = item.Description,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
            }).ToList(),
        });
    }

    private static string FirstNonEmpty(params string?[] values)
    {
        foreach (var value in values)
        {
            if (!string.IsNullOrWhiteSpace(value))
            {
                return value.Trim();
            }
        }

        return string.Empty;
    }
}
