using FixMyArea.Api.Enums;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Notification;

public class Notification
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string UserId { get; set; } = string.Empty;
    public ApplicationUser User { get; set; } = null!;

    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; } = NotificationType.Info;
    public bool IsRead { get; set; } = false;

    public Guid? RelatedIssueId { get; set; }
    public string? TargetLink { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
