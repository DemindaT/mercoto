namespace Mercoto.Api.Models;

public sealed class MercotoSupabaseOptions
{
    public const string SectionName = "Supabase";

    /// <summary>Project URL, e.g. https://your-project.supabase.co</summary>
    public string Url { get; set; } = string.Empty;

    /// <summary>Public anon key (safe for browser clients).</summary>
    public string AnonKey { get; set; } = string.Empty;

    /// <summary>Service role key for server-side storage (bypasses RLS). Never expose to the client.</summary>
    public string ServiceRoleKey { get; set; } = string.Empty;

    /// <summary>Default public bucket for Mercoto media.</summary>
    public string DefaultBucket { get; set; } = "mercoto-media";

    /// <summary>Buckets created automatically on API startup when missing.</summary>
    public string[] Buckets { get; set; } =
    [
        "mercoto-media",
        "mercoto-profiles",
        "mercoto-business",
        "mercoto-triage",
        "mercoto-quotes",
    ];

    /// <summary>Maximum upload size in bytes (default 10 MB).</summary>
    public long MaxUploadBytes { get; set; } = 10 * 1024 * 1024;
}
