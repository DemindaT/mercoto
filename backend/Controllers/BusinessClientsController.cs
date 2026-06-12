using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/clients")]
public class BusinessClientsController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClientDto>>> List(Guid businessId, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var clients = await db.Clients
            .AsNoTracking()
            .Include(x => x.Vehicles)
            .Where(x => x.BusinessId == businessId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ToListAsync(ct);

        return Ok(clients.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<ClientDto>> Create(Guid businessId, [FromBody] UpsertClientRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var client = new BusinessClient
        {
            BusinessId = businessId,
            Name = request.Name.Trim(),
            Email = request.Email?.Trim() ?? string.Empty,
            Phone = request.Phone?.Trim() ?? string.Empty,
            Vehicles = request.Vehicles
                .Where(v => !string.IsNullOrWhiteSpace(v.Registration))
                .Select(v => new ClientVehicle
                {
                    Make = v.Make.Trim(),
                    Model = v.Model.Trim(),
                    Registration = v.Registration.Trim(),
                })
                .ToList(),
        };

        await db.Clients.AddAsync(client, ct);
        await db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetById), new { businessId, id = client.Id }, client.ToDto());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ClientDto>> GetById(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var client = await db.Clients
            .AsNoTracking()
            .Include(x => x.Vehicles)
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);

        return client is null ? NotFound() : Ok(client.ToDto());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ClientDto>> Update(Guid businessId, Guid id, [FromBody] UpsertClientRequest request, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var client = await db.Clients
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (client is null)
        {
            return NotFound();
        }

        client.Name = request.Name.Trim();
        client.Email = request.Email?.Trim() ?? string.Empty;
        client.Phone = request.Phone?.Trim() ?? string.Empty;

        await db.ClientVehicles
            .Where(v => v.ClientId == client.Id)
            .ExecuteDeleteAsync(ct);

        var vehicles = request.Vehicles
            .Where(x => !string.IsNullOrWhiteSpace(x.Registration))
            .Select(v => new ClientVehicle
            {
                ClientId = client.Id,
                Make = v.Make.Trim(),
                Model = v.Model.Trim(),
                Registration = v.Registration.Trim(),
            })
            .ToList();

        if (vehicles.Count > 0)
        {
            await db.ClientVehicles.AddRangeAsync(vehicles, ct);
        }

        await db.SaveChangesAsync(ct);

        var updated = await db.Clients
            .AsNoTracking()
            .Include(x => x.Vehicles)
            .FirstAsync(x => x.Id == client.Id, ct);
        return Ok(updated.ToDto());
    }

    [HttpPatch("{id:guid}/block")]
    public async Task<IActionResult> Block(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var client = await db.Clients.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (client is null)
        {
            return NotFound();
        }

        client.IsBlocked = true;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPatch("{id:guid}/unblock")]
    public async Task<IActionResult> Unblock(Guid businessId, Guid id, CancellationToken ct)
    {
        if (!await HasAccess(businessId, ct))
        {
            return Forbid();
        }

        var client = await db.Clients.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (client is null)
        {
            return NotFound();
        }

        client.IsBlocked = false;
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

        var client = await db.Clients.FirstOrDefaultAsync(x => x.BusinessId == businessId && x.Id == id, ct);
        if (client is null)
        {
            return NotFound();
        }

        db.Clients.Remove(client);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private async Task<bool> HasAccess(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        return await accessService.HasBusinessAccessAsync(businessId, userId, ct);
    }
}
