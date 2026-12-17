namespace FixMyArea.Api.Models.Assignment;

public class IssueEvidence
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid IssueId { get; set; }
    public Issue.Issue Issue { get; set; } = null!;

    public string? BeforeImagePath { get; set; }
    public string? AfterImagePath { get; set; }
    public string? Notes { get; set; }

    public string? UploadedByWorkerId { get; set; }
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
