using FixMyArea.Api.DTOs.Notifications;
using FixMyArea.Api.Enums;

namespace FixMyArea.Api.Interfaces;

public interface INotificationService
{
    Task<NotificationDto> CreateAndSendNotificationAsync(
        string targetUserId,
        string title,
        string message,
        NotificationType type = NotificationType.Info,
        Guid? relatedIssueId = null,
        string? targetLink = null);

    Task NotifySuperAdminsAsync(
        string title,
        string message,
        NotificationType type = NotificationType.Info,
        Guid? relatedIssueId = null,
        string? targetLink = null,
        string? excludeUserId = null);

    Task<IEnumerable<NotificationDto>> GetMyNotificationsAsync(string userId);
    Task<UnreadNotificationCountDto> GetUnreadCountAsync(string userId);
    Task<bool> MarkAsReadAsync(Guid notificationId, string userId);
    Task<bool> MarkAllAsReadAsync(string userId);
}
