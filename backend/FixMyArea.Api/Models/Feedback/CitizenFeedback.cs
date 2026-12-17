using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Feedback;

public class CitizenFeedback
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid IssueId { get; set; }
    public Issue.Issue Issue { get; set; } = null!;

    public string CitizenId { get; set; } = string.Empty;
    public ApplicationUser Citizen { get; set; } = null!;

    public string CitizenName { get; set; } = string.Empty;
    public int Rating { get; set; } // 1 to 5 stars
    public string Category { get; set; } = string.Empty;
    public string FeedbackText { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
