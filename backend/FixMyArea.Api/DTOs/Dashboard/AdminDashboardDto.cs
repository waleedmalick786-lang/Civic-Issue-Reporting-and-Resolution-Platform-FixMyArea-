namespace FixMyArea.Api.DTOs.Dashboard;

public class AdminDashboardDto
{
    public int TotalCitizens { get; set; }
    public int TotalDepartmentOfficers { get; set; }
    public int TotalFieldWorkers { get; set; }
    public int TotalDepartments { get; set; }
    public int TotalIssues { get; set; }
    public int PendingIssues { get; set; }
    public int InProgressIssues { get; set; }
    public int ResolvedIssues { get; set; }
    public int RejectedIssues { get; set; }
    public List<CategoryStatDto> CategoryBreakdown { get; set; } = new();
    public List<CategoryStatDto> StatusDistribution { get; set; } = new();
    public List<MonthlyTrendDto> MonthlyIssueTrends { get; set; } = new();
}
