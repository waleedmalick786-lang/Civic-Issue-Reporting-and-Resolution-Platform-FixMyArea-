using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.Issues;

public class IssueDto
{
    public Guid Id { get; set; }
    public string TrackingNumber { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public IssueStatus Status { get; set; }
    public IssuePriority Priority { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string Address { get; set; } = string.Empty;
    public string? Landmark { get; set; }

    public string CitizenId { get; set; } = string.Empty;
    public string CitizenName { get; set; } = string.Empty;
    public string CitizenEmail { get; set; } = string.Empty;

    public int? DepartmentId { get; set; }
    public string? DepartmentName { get; set; }

    public string? AssignedWorkerId { get; set; }
    public string? AssignedWorkerName { get; set; }

    public string? RejectionReason { get; set; }
    public int UpvotesCount { get; set; }
    public bool HasUpvoted { get; set; }
    public int? FeedbackRating { get; set; }

    public List<string> Images { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
}
