using System.ComponentModel.DataAnnotations;

namespace Mercoto.Api.Models;

public sealed class TeamMemberDto
{
    public Guid Id { get; set; }
    public Guid MembershipId { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required string Role { get; set; }
    public DateTime JoinedAtUtc { get; set; }
}

public sealed class TeamJoinRequestDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required string Message { get; set; }
    public required string Status { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}

public sealed class SubmitTeamJoinRequest
{
    [MaxLength(500)]
    public string? Message { get; set; }
}

public sealed class InviteTeamMemberRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Role { get; set; } = nameof(BusinessRole.Staff);
}

public sealed class UpdateTeamMemberRequest
{
    [Required]
    public string Role { get; set; } = string.Empty;
}
