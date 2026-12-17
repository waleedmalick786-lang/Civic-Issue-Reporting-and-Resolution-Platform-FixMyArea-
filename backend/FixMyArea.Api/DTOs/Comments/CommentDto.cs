namespace FixMyArea.Api.DTOs.Comments;

public class CommentDto
{
    public Guid Id { get; set; }
    public Guid IssueId { get; set; }
    public string AuthorId { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
    public string AuthorRole { get; set; } = string.Empty;
    public string CommentText { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
