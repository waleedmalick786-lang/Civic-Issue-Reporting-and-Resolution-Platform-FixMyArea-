using FixMyArea.Api.Enums;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Issue;

public class AbuseReport
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid IssueId { get; set; }
    public Issue Issue { get; set; } = null!;

    public string ReportedByUserId { get; set; } = string.Empty;
    public ApplicationUser ReportedByUser { get; set; } = null!;

    public string Reason { get; set; } = string.Empty;
    public AbuseReportStatus Status { get; set; } = AbuseReportStatus.Pending;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
