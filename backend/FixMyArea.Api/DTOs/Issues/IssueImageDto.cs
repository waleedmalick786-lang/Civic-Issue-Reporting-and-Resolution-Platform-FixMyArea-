namespace FixMyArea.Api.DTOs.Issues;

public class IssueImageDto
{
    public Guid Id { get; set; }
    public string ImagePath { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
}
