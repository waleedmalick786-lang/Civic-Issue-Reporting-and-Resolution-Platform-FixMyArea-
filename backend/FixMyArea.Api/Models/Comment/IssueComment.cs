using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Comment;

public class IssueComment
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid IssueId { get; set; }
    public Issue.Issue Issue { get; set; } = null!;

    public string AuthorId { get; set; } = string.Empty;
    public ApplicationUser Author { get; set; } = null!;

    public string AuthorName { get; set; } = string.Empty;
    public string AuthorRole { get; set; } = string.Empty;

    public string CommentText { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
