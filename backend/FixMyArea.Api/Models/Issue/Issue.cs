using FixMyArea.Api.Enums;
using FixMyArea.Api.Models.Assignment;
using FixMyArea.Api.Models.Comment;
using FixMyArea.Api.Models.Feedback;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Issue;

public class Issue
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string TrackingNumber { get; set; } = string.Empty;

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    // Category FK
    public int CategoryId { get; set; }
    public IssueCategory Category { get; set; } = null!;

    public IssueStatus Status { get; set; } = IssueStatus.Pending;
    public IssuePriority Priority { get; set; } = IssuePriority.Medium;

    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string Address { get; set; } = string.Empty;
    public string? Landmark { get; set; }

    // Reporting Citizen FK
    public string CitizenId { get; set; } = string.Empty;
    public ApplicationUser Citizen { get; set; } = null!;

    // Department FK (Nullable)
    public int? DepartmentId { get; set; }
    public Department.Department? Department { get; set; }

    // Assigned Worker FK (Nullable)
    public string? AssignedWorkerId { get; set; }
    public ApplicationUser? AssignedWorker { get; set; }

    public string? RejectionReason { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }

    // Navigation Properties
    public ICollection<IssueImage> Images { get; set; } = new List<IssueImage>();
    public IssueEvidence? Evidence { get; set; }
    public ICollection<IssueStatusHistory> StatusHistory { get; set; } = new List<IssueStatusHistory>();
    public ICollection<IssueComment> Comments { get; set; } = new List<IssueComment>();
    public ICollection<IssueVote> Votes { get; set; } = new List<IssueVote>();
    public CitizenFeedback? Feedback { get; set; }
    public ICollection<AbuseReport> AbuseReports { get; set; } = new List<AbuseReport>();
}
