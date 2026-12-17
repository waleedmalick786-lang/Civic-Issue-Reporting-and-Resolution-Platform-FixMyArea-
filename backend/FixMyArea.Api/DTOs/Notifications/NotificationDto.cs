using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.Notifications;

public class NotificationDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public bool IsRead { get; set; }
    public Guid? RelatedIssueId { get; set; }
    public string? TargetLink { get; set; }
    public DateTime CreatedAt { get; set; }
}
