using FixMyArea.Api.DTOs.Issues;

namespace FixMyArea.Api.DTOs.Dashboard;

public class WorkerDashboardDto
{
    public int TotalAssignedTasks { get; set; }
    public int PendingTasks { get; set; }
    public int InProgressTasks { get; set; }
    public int CompletedTasks { get; set; }
    public List<IssueDto> RecentAssignedTasks { get; set; } = new();
}
