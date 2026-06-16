using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Mercoto.Api.Services;

namespace Mercoto.Api.Filters;

/// <summary>
/// Enforces business membership for any action that receives a <c>businessId</c> route argument.
/// </summary>
public sealed class BusinessMembershipAuthorizationFilter(IBusinessAccessService accessService) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var endpoint = context.HttpContext.GetEndpoint();
        if (endpoint?.Metadata.GetMetadata<IAllowAnonymous>() is not null)
        {
            await next();
            return;
        }

        if (context.HttpContext.User.Identity?.IsAuthenticated != true)
        {
            await next();
            return;
        }

        if (!TryResolveBusinessId(context, out var businessId))
        {
            await next();
            return;
        }

        if (IsJoinRequestSubmission(context))
        {
            await next();
            return;
        }

        var userId = context.HttpContext.User.GetRequiredUserId();
        if (!await accessService.HasBusinessAccessAsync(businessId, userId, context.HttpContext.RequestAborted))
        {
            context.Result = new ForbidResult();
            return;
        }

        await next();
    }

    private static bool IsJoinRequestSubmission(ActionExecutingContext context)
    {
        var request = context.HttpContext.Request;
        if (!HttpMethods.IsPost(request.Method))
        {
            return false;
        }

        var path = request.Path.Value ?? string.Empty;
        return path.EndsWith("/team/requests", StringComparison.OrdinalIgnoreCase);
    }

    private static bool TryResolveBusinessId(ActionExecutingContext context, out Guid businessId)
    {
        businessId = Guid.Empty;

        if (!context.ActionArguments.TryGetValue("businessId", out var value) || value is null)
        {
            return false;
        }

        switch (value)
        {
            case Guid guid when guid != Guid.Empty:
                businessId = guid;
                return true;
            case string text when Guid.TryParse(text, out var parsed) && parsed != Guid.Empty:
                businessId = parsed;
                return true;
            default:
                return false;
        }
    }
}
