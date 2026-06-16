namespace Mercoto.Api.Models;

public sealed class BusinessMarketplaceDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public double Rating { get; set; }
    public int ReviewCount { get; set; }
    public string Location { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public List<string> PhotoUrls { get; set; } = [];
}
