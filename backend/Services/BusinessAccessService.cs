using Microsoft.EntityFrameworkCore;
using Mercoto.Api.Data;
using Mercoto.Api.Models;

namespace Mercoto.Api.Services;

public interface IBusinessAccessService
{
    Task<BusinessMembership?> GetMembershipAsync(Guid businessId, Guid userId, CancellationToken ct);
    Task<bool> HasBusinessAccessAsync(Guid businessId, Guid userId, CancellationToken ct);
    Task<bool> CanManageTeamAsync(Guid businessId, Guid userId, CancellationToken ct);
}

public sealed class BusinessAccessService(AppDbContext db) : IBusinessAccessService
{
    public Task<BusinessMembership?> GetMembershipAsync(Guid businessId, Guid userId, CancellationToken ct) =>
        db.BusinessMemberships
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.BusinessId == businessId && x.UserId == userId, ct);

    public async Task<bool> HasBusinessAccessAsync(Guid businessId, Guid userId, CancellationToken ct) =>
        await db.BusinessMemberships
            .AsNoTracking()
            .AnyAsync(x => x.BusinessId == businessId && x.UserId == userId, ct);

    public async Task<bool> CanManageTeamAsync(Guid businessId, Guid userId, CancellationToken ct)
    {
        var role = await db.BusinessMemberships
            .AsNoTracking()
            .Where(x => x.BusinessId == businessId && x.UserId == userId)
            .Select(x => x.Role)
            .FirstOrDefaultAsync(ct);

        return role is BusinessRole.Owner or BusinessRole.Manager;
    }
}
