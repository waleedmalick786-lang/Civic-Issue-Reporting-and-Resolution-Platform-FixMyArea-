using FixMyArea.Api.DTOs.Issues;

namespace FixMyArea.Api.DTOs.Dashboard;

public class OfficerDashboardDto
{
    public int TotalDepartmentIssues { get; set; }
    public int IncomingIssues { get; set; }
    public int PendingIssues { get; set; }
    public int InProgressIssues { get; set; }
    public int ResolvedIssues { get; set; }
    public int AssignedTasks { get; set; }
    public int ActiveWorkers { get; set; }
    public double? AverageResolutionDays { get; set; }
    public int SlaCompliancePercentage { get; set; }
    public List<MonthlyTrendDto> MonthlyIssueTrends { get; set; } = new();
    public List<IssueDto> RecentDepartmentIssues { get; set; } = new();
}
