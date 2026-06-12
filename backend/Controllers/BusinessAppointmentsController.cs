using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/appointments")]
public class BusinessAppointmentsController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AppointmentDto>>> List(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var appointments = await db.Appointments
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Service)
            .Where(x => x.BusinessId == businessId)
            .OrderByDescending(x => x.StartAtUtc)
            .ToListAsync(ct);

        return Ok(appointments.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<AppointmentDto>> Create(Guid businessId, [FromBody] UpsertAppointmentRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var service = await db.Services.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == request.ServiceId, ct);
        if (service is null)
        {
            return ValidationProblem("ServiceId is invalid.");
        }

        if (request.ClientId.HasValue)
        {
            var clientExists = await db.Clients.AnyAsync(x => x.BusinessId == businessId && x.Id == request.ClientId.Value, ct);
            if (!clientExists)
            {
                return ValidationProblem("ClientId is invalid.");
            }
        }

        if (request.EndAtUtc <= request.StartAtUtc)
        {
            return ValidationProblem("EndAtUtc must be after StartAtUtc.");
        }

        if (!await IsValidStaff(businessId, request.StaffUserId, ct))
        {
            return ValidationProblem("StaffUserId is invalid for this business.");
        }

        var appointment = new BusinessAppointment
        {
            BusinessId = businessId,
            ClientId = request.ClientId,
            ServiceId = request.ServiceId,
            StaffUserId = request.StaffUserId,
            StaffName = request.StaffName.Trim(),
            VehicleLabel = request.VehicleLabel.Trim(),
            StartAtUtc = request.StartAtUtc,
            EndAtUtc = request.EndAtUtc,
            Notes = request.Notes?.Trim(),
            Price = request.Price,
            Status = AppointmentStatus.Booked,
        };

        await db.Appointments.AddAsync(appointment, ct);

        var clientName = request.ClientId.HasValue
            ? await db.Clients.Where(x => x.Id == request.ClientId.Value).Select(x => x.Name).FirstOrDefaultAsync(ct)
            : null;
        await db.Notifications.AddAsync(new BusinessNotification
        {
            BusinessId = businessId,
            Type = "appointment",
            Title = "New appointment booked",
            Body = $"{service.Name} for {clientName ?? "walk-in client"} on {request.StartAtUtc:dd MMM, HH:mm} UTC.",
            LinkPath = "/business/dashboard/appointments",
        }, ct);

        await db.SaveChangesAsync(ct);

        var hydrated = await db.Appointments
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Service)
            .FirstAsync(x => x.Id == appointment.Id, ct);

        return CreatedAtAction(nameof(GetById), new { businessId, id = appointment.Id }, hydrated.ToDto());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<AppointmentDto>> GetById(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var appointment = await db.Appointments
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Service)
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);

        return appointment is null ? NotFound() : Ok(appointment.ToDto());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<AppointmentDto>> Update(Guid businessId, Guid id, [FromBody] UpsertAppointmentRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var appointment = await db.Appointments
            .Include(x => x.Client)
            .Include(x => x.Service)
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (appointment is null)
        {
            return NotFound();
        }

        if (request.EndAtUtc <= request.StartAtUtc)
        {
            return ValidationProblem("EndAtUtc must be after StartAtUtc.");
        }

        // Referenced objects must belong to the same business (prevents cross-tenant reads).
        var serviceExists = await db.Services.AnyAsync(x => x.BusinessId == businessId && x.Id == request.ServiceId, ct);
        if (!serviceExists)
        {
            return ValidationProblem("ServiceId is invalid.");
        }

        if (request.ClientId.HasValue)
        {
            var clientExists = await db.Clients.AnyAsync(x => x.BusinessId == businessId && x.Id == request.ClientId.Value, ct);
            if (!clientExists)
            {
                return ValidationProblem("ClientId is invalid.");
            }
        }

        if (!await IsValidStaff(businessId, request.StaffUserId, ct))
        {
            return ValidationProblem("StaffUserId is invalid for this business.");
        }

        appointment.ClientId = request.ClientId;
        appointment.ServiceId = request.ServiceId;
        appointment.StaffUserId = request.StaffUserId;
        appointment.StaffName = request.StaffName.Trim();
        appointment.VehicleLabel = request.VehicleLabel.Trim();
        appointment.StartAtUtc = request.StartAtUtc;
        appointment.EndAtUtc = request.EndAtUtc;
        appointment.Notes = request.Notes?.Trim();
        appointment.Price = request.Price;

        await db.SaveChangesAsync(ct);

        var hydrated = await db.Appointments
            .AsNoTracking()
            .Include(x => x.Client)
            .Include(x => x.Service)
            .FirstAsync(x => x.Id == appointment.Id, ct);
        return Ok(hydrated.ToDto());
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid businessId, Guid id, [FromBody] UpdateAppointmentStatusRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var appointment = await db.Appointments.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (appointment is null)
        {
            return NotFound();
        }

        if (!Enum.TryParse<AppointmentStatus>(request.Status, true, out var status))
        {
            return ValidationProblem("Invalid status.");
        }

        appointment.Status = status;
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

        var appointment = await db.Appointments.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (appointment is null)
        {
            return NotFound();
        }

        db.Appointments.Remove(appointment);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }

    /// <summary>Assigned staff must be a member of the business.</summary>
    private async Task<bool> IsValidStaff(Guid businessId, Guid? staffUserId, CancellationToken ct)
    {
        if (!staffUserId.HasValue) return true;
        return await db.BusinessMemberships.AnyAsync(
            x => x.BusinessId == businessId && x.UserId == staffUserId.Value, ct);
    }

    private ActionResult ValidationProblem(string detail)
    {
        ModelState.AddModelError("validation", detail);
        return ValidationProblem(ModelState);
    }
}
