namespace FixMyArea.Api.DTOs.Feedback;

public class FeedbackDto
{
    public Guid Id { get; set; }
    public Guid IssueId { get; set; }
    public string CitizenId { get; set; } = string.Empty;
    public string CitizenName { get; set; } = string.Empty;
    public int Rating { get; set; }
    public string Category { get; set; } = string.Empty;
    public string FeedbackText { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
