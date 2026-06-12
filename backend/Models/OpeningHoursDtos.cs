namespace Mercoto.Api.Models;

public sealed class OpeningHoursSlotDto
{
    public string Start { get; set; } = "09:00";
    public string End { get; set; } = "16:00";
}

public sealed class OpeningHoursDayDto
{
    public string Day { get; set; } = string.Empty;
    public bool IsOpen { get; set; }
    public List<OpeningHoursSlotDto> Slots { get; set; } = [];
}
