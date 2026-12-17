using Microsoft.AspNetCore.Identity;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Models.Department;
using FixMyArea.Api.Models.Issue;
using FixMyArea.Api.Models.Comment;
using FixMyArea.Api.Models.Notification;

namespace FixMyArea.Api.Models.User;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    
    // Department Foreign Key (for Officers & Field Workers)
    public int? DepartmentId { get; set; }
    public Department.Department? Department { get; set; }

    // Worker Status (for Field Workers)
    public WorkerStatus? WorkerStatus { get; set; }

    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<Issue.Issue> ReportedIssues { get; set; } = new List<Issue.Issue>();
    public ICollection<Issue.Issue> AssignedWorkerIssues { get; set; } = new List<Issue.Issue>();
    public ICollection<IssueVote> Votes { get; set; } = new List<IssueVote>();
    public ICollection<IssueComment> Comments { get; set; } = new List<IssueComment>();
    public ICollection<Notification.Notification> Notifications { get; set; } = new List<Notification.Notification>();
}
