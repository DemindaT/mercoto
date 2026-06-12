using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/reports")]
public class BusinessReportsController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet("sales")]
    public async Task<ActionResult<IEnumerable<SalesReportPointDto>>> Sales(
        Guid businessId,
        [FromQuery] int days = 30,
        CancellationToken ct = default)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        days = Math.Clamp(days, 1, 365);
        var start = DateTime.UtcNow.Date.AddDays(-days + 1);
        var end = DateTime.UtcNow.Date.AddDays(1);

        var completed = await db.Appointments
            .AsNoTracking()
            .Where(x =>
                x.BusinessId == businessId &&
                x.Status == AppointmentStatus.Completed &&
                x.EndAtUtc >= start &&
                x.EndAtUtc < end)
            .ToListAsync(ct);

        var byDay = completed
            .GroupBy(x => x.EndAtUtc.Date)
            .ToDictionary(
                g => g.Key,
                g => new SalesReportPointDto
                {
                    Date = g.Key.ToString("yyyy-MM-dd"),
                    Revenue = g.Sum(x => x.Price),
                    CompletedAppointments = g.Count(),
                });

        var output = new List<SalesReportPointDto>(days);
        for (var i = 0; i < days; i++)
        {
            var day = start.AddDays(i);
            if (byDay.TryGetValue(day, out var point))
            {
                output.Add(point);
            }
            else
            {
                output.Add(new SalesReportPointDto
                {
                    Date = day.ToString("yyyy-MM-dd"),
                    Revenue = 0,
                    CompletedAppointments = 0,
                });
            }
        }

        return Ok(output);
    }

    [HttpGet("appointments")]
    public async Task<ActionResult<AppointmentReportDto>> Appointments(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var grouped = await db.Appointments
            .AsNoTracking()
            .Where(x => x.BusinessId == businessId)
            .GroupBy(x => x.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        int Count(AppointmentStatus status) => grouped.FirstOrDefault(x => x.Status == status)?.Count ?? 0;

        var report = new AppointmentReportDto
        {
            Total = grouped.Sum(x => x.Count),
            Upcoming = Count(AppointmentStatus.Booked) + Count(AppointmentStatus.Confirmed),
            InProgress = Count(AppointmentStatus.Arrived) + Count(AppointmentStatus.InProgress),
            Completed = Count(AppointmentStatus.Completed),
            Cancelled = Count(AppointmentStatus.Cancelled),
            NoShow = Count(AppointmentStatus.NoShow),
        };

        return Ok(report);
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }
}
