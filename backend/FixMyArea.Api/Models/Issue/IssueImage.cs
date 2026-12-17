namespace FixMyArea.Api.Models.Issue;

public class IssueImage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid IssueId { get; set; }
    public Issue Issue { get; set; } = null!;

    public string ImagePath { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
