using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.AbuseReports;

public class AbuseReportDto
{
    public Guid Id { get; set; }
    public Guid IssueId { get; set; }
    public string IssueTrackingNumber { get; set; } = string.Empty;
    public string IssueTitle { get; set; } = string.Empty;
    public IssueStatus IssueStatus { get; set; }
    public string ReportedByUserId { get; set; } = string.Empty;
    public string ReportedBy { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public AbuseReportStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
}
