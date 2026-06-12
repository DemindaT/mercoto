namespace Mercoto.Api.Models;

public record BusinessSummaryDto(
    string Id,
    string Name,
    double Rating,
    int ReviewCount,
    string Location,
    string ImageUrl);
