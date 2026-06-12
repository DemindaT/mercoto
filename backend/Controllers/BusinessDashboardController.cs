using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/dashboard")]
public class BusinessDashboardController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet("overview")]
    public async Task<ActionResult<BusinessDashboardOverviewDto>> Overview(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        if (!await accessService.HasBusinessAccessAsync(businessId, userId, ct))
        {
            return Forbid();
        }

        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var monthEnd = monthStart.AddMonths(1);

        var servicesCount = await db.Services.CountAsync(x => x.BusinessId == businessId, ct);
        var clientsCount = await db.Clients.CountAsync(x => x.BusinessId == businessId, ct);
        var upcoming = await db.Appointments.CountAsync(x =>
            x.BusinessId == businessId &&
            x.StartAtUtc >= now &&
            (x.Status == AppointmentStatus.Booked || x.Status == AppointmentStatus.Confirmed), ct);

        var pendingQuotes = await db.Quotes.CountAsync(x =>
            x.BusinessId == businessId &&
            x.Status == QuoteStatus.Pending, ct);

        var revenue = await db.Appointments
            .Where(x =>
                x.BusinessId == businessId &&
                x.Status == AppointmentStatus.Completed &&
                x.EndAtUtc >= monthStart &&
                x.EndAtUtc < monthEnd)
            .SumAsync(x => x.Price, ct);

        return Ok(new BusinessDashboardOverviewDto
        {
            ServicesCount = servicesCount,
            ClientsCount = clientsCount,
            UpcomingAppointments = upcoming,
            PendingQuotes = pendingQuotes,
            ThisMonthRevenue = revenue,
        });
    }
}
