using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;
using Mercoto.Api.Services;

namespace Mercoto.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/business/{businessId:guid}/team")]
public sealed class BusinessTeamController(
    AppDbContext db,
    IBusinessAccessService accessService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TeamMemberDto>>> List(Guid businessId, CancellationToken ct)
    {
        if (!await accessService.HasBusinessAccessAsync(businessId, User.GetRequiredUserId(), ct))
        {
            return Forbid();
        }

        var members = await db.BusinessMemberships
            .AsNoTracking()
            .Include(x => x.User)
            .Where(x => x.BusinessId == businessId)
            .OrderBy(x => x.Role)
            .ThenBy(x => x.User.FullName)
            .Select(x => new TeamMemberDto
            {
                Id = x.UserId,
                MembershipId = x.Id,
                Name = x.User.FullName,
                Email = x.User.Email,
                Role = x.Role.ToString(),
                JoinedAtUtc = x.CreatedAtUtc,
            })
            .ToListAsync(ct);

        return Ok(members);
    }

    [HttpGet("requests")]
    public async Task<ActionResult<IEnumerable<TeamJoinRequestDto>>> ListRequests(Guid businessId, CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();
        if (!await accessService.CanManageTeamAsync(businessId, userId, ct))
        {
            return Forbid();
        }

        var requests = await db.BusinessMembershipRequests
            .AsNoTracking()
            .Include(x => x.User)
            .Where(x => x.BusinessId == businessId && x.Status == MembershipRequestStatus.Pending)
            .OrderByDescending(x => x.CreatedAtUtc)
            .Select(x => new TeamJoinRequestDto
            {
                Id = x.Id,
                UserId = x.UserId,
                Name = x.User.FullName,
                Email = x.User.Email,
                Message = x.Message,
                Status = x.Status.ToString(),
                CreatedAtUtc = x.CreatedAtUtc,
            })
            .ToListAsync(ct);

        return Ok(requests);
    }

    [HttpPost("requests")]
    public async Task<ActionResult<TeamJoinRequestDto>> SubmitRequest(
        Guid businessId,
        [FromBody] SubmitTeamJoinRequest request,
        CancellationToken ct)
    {
        var userId = User.GetRequiredUserId();

        var businessExists = await db.Businesses.AnyAsync(x => x.Id == businessId, ct);
        if (!businessExists)
        {
            return NotFound(new { message = "Business not found." });
        }

        if (await accessService.HasBusinessAccessAsync(businessId, userId, ct))
        {
            return Conflict(new { message = "You are already a member of this store." });
        }

        var hasPending = await db.BusinessMembershipRequests.AnyAsync(
            x => x.BusinessId == businessId &&
                 x.UserId == userId &&
                 x.Status == MembershipRequestStatus.Pending,
            ct);
        if (hasPending)
        {
            return Conflict(new { message = "You already have a pending request for this store." });
        }

        var message = (request.Message ?? string.Empty).Trim();
        if (message.Length > 500)
        {
            message = message[..500];
        }

        var joinRequest = new BusinessMembershipRequest
        {
            BusinessId = businessId,
            UserId = userId,
            Message = message,
            Status = MembershipRequestStatus.Pending,
        };

        await db.BusinessMembershipRequests.AddAsync(joinRequest, ct);

        var businessName = await db.Businesses
            .Where(x => x.Id == businessId)
            .Select(x => x.Name)
            .FirstAsync(ct);

        await db.Notifications.AddAsync(new BusinessNotification
        {
            BusinessId = businessId,
            Type = "team",
            Title = "New team join request",
            Body = $"{(await db.Users.Where(u => u.Id == userId).Select(u => u.FullName).FirstAsync(ct))} requested access.",
            LinkPath = "/business/dashboard/members",
        }, ct);

        await db.SaveChangesAsync(ct);

        var user = await db.Users.AsNoTracking().FirstAsync(x => x.Id == userId, ct);

        return CreatedAtAction(
            nameof(ListRequests),
            new { businessId },
            new TeamJoinRequestDto
            {
                Id = joinRequest.Id,
                UserId = userId,
                Name = user.FullName,
                Email = user.Email,
                Message = joinRequest.Message,
                Status = joinRequest.Status.ToString(),
                CreatedAtUtc = joinRequest.CreatedAtUtc,
            });
    }

    [HttpPost("requests/{requestId:guid}/accept")]
    public async Task<ActionResult<TeamMemberDto>> AcceptRequest(
        Guid businessId,
        Guid requestId,
        [FromBody] UpdateTeamMemberRequest? request,
        CancellationToken ct)
    {
        var reviewerId = User.GetRequiredUserId();
        if (!await accessService.CanManageTeamAsync(businessId, reviewerId, ct))
        {
            return Forbid();
        }

        var joinRequest = await db.BusinessMembershipRequests
            .Include(x => x.User)
            .FirstOrDefaultAsync(
                x => x.Id == requestId &&
                     x.BusinessId == businessId &&
                     x.Status == MembershipRequestStatus.Pending,
                ct);

        if (joinRequest is null)
        {
            return NotFound();
        }

        if (await db.BusinessMemberships.AnyAsync(
                x => x.BusinessId == businessId && x.UserId == joinRequest.UserId,
                ct))
        {
            joinRequest.Status = MembershipRequestStatus.Declined;
            joinRequest.ReviewedAtUtc = DateTime.UtcNow;
            joinRequest.ReviewedByUserId = reviewerId;
            await db.SaveChangesAsync(ct);
            return Conflict(new { message = "User is already a member." });
        }

        var role = ParseRole(request?.Role) ?? BusinessRole.Staff;
        if (role == BusinessRole.Owner)
        {
            return ValidationProblem("Cannot assign Owner role via join request.");
        }

        var membership = new BusinessMembership
        {
            BusinessId = businessId,
            UserId = joinRequest.UserId,
            Role = role,
        };

        joinRequest.Status = MembershipRequestStatus.Accepted;
        joinRequest.ReviewedAtUtc = DateTime.UtcNow;
        joinRequest.ReviewedByUserId = reviewerId;

        await db.BusinessMemberships.AddAsync(membership, ct);
        await db.SaveChangesAsync(ct);

        return Ok(new TeamMemberDto
        {
            Id = membership.UserId,
            MembershipId = membership.Id,
            Name = joinRequest.User.FullName,
            Email = joinRequest.User.Email,
            Role = membership.Role.ToString(),
            JoinedAtUtc = membership.CreatedAtUtc,
        });
    }

    [HttpPost("requests/{requestId:guid}/decline")]
    public async Task<IActionResult> DeclineRequest(Guid businessId, Guid requestId, CancellationToken ct)
    {
        var reviewerId = User.GetRequiredUserId();
        if (!await accessService.CanManageTeamAsync(businessId, reviewerId, ct))
        {
            return Forbid();
        }

        var joinRequest = await db.BusinessMembershipRequests
            .FirstOrDefaultAsync(
                x => x.Id == requestId &&
                     x.BusinessId == businessId &&
                     x.Status == MembershipRequestStatus.Pending,
                ct);

        if (joinRequest is null)
        {
            return NotFound();
        }

        joinRequest.Status = MembershipRequestStatus.Declined;
        joinRequest.ReviewedAtUtc = DateTime.UtcNow;
        joinRequest.ReviewedByUserId = reviewerId;
        await db.SaveChangesAsync(ct);

        return NoContent();
    }

    [HttpPost("invite")]
    public async Task<ActionResult<TeamMemberDto>> Invite(
        Guid businessId,
        [FromBody] InviteTeamMemberRequest request,
        CancellationToken ct)
    {
        var inviterId = User.GetRequiredUserId();
        if (!await accessService.CanManageTeamAsync(businessId, inviterId, ct))
        {
            return Forbid();
        }

        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(x => x.Email.ToLower() == email, ct);
        if (user is null)
        {
            return NotFound(new { message = "No Mercoto account found with that email." });
        }

        if (await db.BusinessMemberships.AnyAsync(x => x.BusinessId == businessId && x.UserId == user.Id, ct))
        {
            return Conflict(new { message = "This person is already on the team." });
        }

        var role = ParseRole(request.Role) ?? BusinessRole.Staff;
        if (role == BusinessRole.Owner)
        {
            var inviterRole = await db.BusinessMemberships
                .Where(x => x.BusinessId == businessId && x.UserId == inviterId)
                .Select(x => x.Role)
                .FirstAsync(ct);
            if (inviterRole != BusinessRole.Owner)
            {
                return Forbid();
            }
        }

        var membership = new BusinessMembership
        {
            BusinessId = businessId,
            UserId = user.Id,
            Role = role,
        };

        await db.BusinessMemberships.AddAsync(membership, ct);

        await db.Notifications.AddAsync(new BusinessNotification
        {
            BusinessId = businessId,
            Type = "team",
            Title = "Added to store team",
            Body = $"You were added to the workspace as {role}.",
            LinkPath = "/business/dashboard",
        }, ct);

        await db.SaveChangesAsync(ct);

        return CreatedAtAction(
            nameof(List),
            new { businessId },
            new TeamMemberDto
            {
                Id = user.Id,
                MembershipId = membership.Id,
                Name = user.FullName,
                Email = user.Email,
                Role = membership.Role.ToString(),
                JoinedAtUtc = membership.CreatedAtUtc,
            });
    }

    [HttpPatch("{memberUserId:guid}")]
    public async Task<ActionResult<TeamMemberDto>> UpdateRole(
        Guid businessId,
        Guid memberUserId,
        [FromBody] UpdateTeamMemberRequest request,
        CancellationToken ct)
    {
        var actorId = User.GetRequiredUserId();
        if (!await accessService.CanManageTeamAsync(businessId, actorId, ct))
        {
            return Forbid();
        }

        var parsedRole = ParseRole(request.Role);
        if (parsedRole is not BusinessRole role)
        {
            return ValidationProblem("Invalid role.");
        }

        var membership = await db.BusinessMemberships
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.UserId == memberUserId, ct);

        if (membership is null)
        {
            return NotFound();
        }

        if (membership.Role == BusinessRole.Owner && role != BusinessRole.Owner)
        {
            var ownerCount = await db.BusinessMemberships.CountAsync(
                x => x.BusinessId == businessId && x.Role == BusinessRole.Owner,
                ct);
            if (ownerCount <= 1)
            {
                return Conflict(new { message = "Each store must have at least one owner." });
            }
        }

        if (role == BusinessRole.Owner)
        {
            var actorRole = await db.BusinessMemberships
                .Where(x => x.BusinessId == businessId && x.UserId == actorId)
                .Select(x => x.Role)
                .FirstAsync(ct);
            if (actorRole != BusinessRole.Owner)
            {
                return Forbid();
            }
        }

        membership.Role = role;
        await db.SaveChangesAsync(ct);

        return Ok(new TeamMemberDto
        {
            Id = membership.UserId,
            MembershipId = membership.Id,
            Name = membership.User.FullName,
            Email = membership.User.Email,
            Role = membership.Role.ToString(),
            JoinedAtUtc = membership.CreatedAtUtc,
        });
    }

    [HttpDelete("{memberUserId:guid}")]
    public async Task<IActionResult> Remove(Guid businessId, Guid memberUserId, CancellationToken ct)
    {
        var actorId = User.GetRequiredUserId();
        if (!await accessService.CanManageTeamAsync(businessId, actorId, ct))
        {
            return Forbid();
        }

        if (memberUserId == actorId)
        {
            return Conflict(new { message = "You cannot remove yourself. Ask another owner." });
        }

        var membership = await db.BusinessMemberships
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.UserId == memberUserId, ct);

        if (membership is null)
        {
            return NotFound();
        }

        if (membership.Role == BusinessRole.Owner)
        {
            var ownerCount = await db.BusinessMemberships.CountAsync(
                x => x.BusinessId == businessId && x.Role == BusinessRole.Owner,
                ct);
            if (ownerCount <= 1)
            {
                return Conflict(new { message = "Cannot remove the last owner." });
            }
        }

        db.BusinessMemberships.Remove(membership);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static BusinessRole? ParseRole(string? value) =>
        Enum.TryParse<BusinessRole>(value, true, out var role) ? role : null;

    private ActionResult ValidationProblem(string detail)
    {
        ModelState.AddModelError("validation", detail);
        return ValidationProblem(ModelState);
    }
}
