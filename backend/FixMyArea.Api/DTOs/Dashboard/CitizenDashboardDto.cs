using FixMyArea.Api.DTOs.Issues;

namespace FixMyArea.Api.DTOs.Dashboard;

public class CitizenDashboardDto
{
    public int TotalReports { get; set; }
    public int PendingReports { get; set; }
    public int InProgressReports { get; set; }
    public int ResolvedReports { get; set; }
    public List<IssueDto> RecentIssues { get; set; } = new();
}
