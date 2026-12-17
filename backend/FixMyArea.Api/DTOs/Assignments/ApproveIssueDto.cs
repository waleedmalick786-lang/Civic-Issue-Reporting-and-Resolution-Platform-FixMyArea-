using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.Assignments;

public class ApproveIssueDto
{
    public IssuePriority? Priority { get; set; }
    public string? Notes { get; set; }
}
