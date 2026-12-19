using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Notifications;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Hubs;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Notification;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Services;

public class NotificationService : INotificationService
{
    private readonly ApplicationDbContext _context;
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly ILogger<NotificationService> _logger;
    private readonly UserManager<ApplicationUser> _userManager;

    public NotificationService(
        ApplicationDbContext context,
        IHubContext<NotificationHub> hubContext,
        ILogger<NotificationService> logger,
        UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _hubContext = hubContext;
        _logger = logger;
        _userManager = userManager;
    }

    public async Task<NotificationDto> CreateAndSendNotificationAsync(
        string targetUserId,
        string title,
        string message,
        NotificationType type = NotificationType.Info,
        Guid? relatedIssueId = null,
        string? targetLink = null)
    {
        var targetUser = await _context.Users.FindAsync(targetUserId);
        if (targetUser == null)
        {
            throw new KeyNotFoundException($"Target user with ID '{targetUserId}' not found.");
        }

        var notification = new Notification
        {
            Id = Guid.NewGuid(),
            UserId = targetUserId,
            Title = title,
            Message = message,
            Type = type,
            IsRead = false,
            RelatedIssueId = relatedIssueId,
            TargetLink = targetLink ?? (relatedIssueId.HasValue ? $"/citizen/my-reports/{relatedIssueId.Value}" : null),
            CreatedAt = DateTime.UtcNow
        };

        // 1. Save to SQL Server Database first
        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        var dto = MapToDto(notification);

        // 2. Dispatch real-time notification via SignalR (Catch exceptions safely)
        try
        {
            await _hubContext.Clients.User(targetUserId).SendAsync("ReceiveNotification", dto);
            await _hubContext.Clients.Group($"User_{targetUserId}").SendAsync("ReceiveNotification", dto);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "SignalR real-time notification delivery failed for user {UserId}. Saved in DB.", targetUserId);
        }

        return dto;
    }

    public async Task NotifySuperAdminsAsync(
        string title,
        string message,
        NotificationType type = NotificationType.Info,
        Guid? relatedIssueId = null,
        string? targetLink = null,
        string? excludeUserId = null)
    {
        var superAdmins = await _userManager.GetUsersInRoleAsync("SuperAdmin");
        var activeAdminIds = superAdmins
            .Where(u => u.IsActive && (string.IsNullOrEmpty(excludeUserId) || u.Id != excludeUserId))
            .Select(u => u.Id)
            .Distinct()
            .ToList();

        var resolvedTargetLink = targetLink ?? (relatedIssueId.HasValue ? $"/issues/{relatedIssueId.Value}" : "/admin/complaints");

        foreach (var adminId in activeAdminIds)
        {
            await CreateAndSendNotificationAsync(
                adminId,
                title,
                message,
                type,
                relatedIssueId,
                resolvedTargetLink);
        }
    }

    public async Task<IEnumerable<NotificationDto>> GetMyNotificationsAsync(string userId)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();

        return notifications.Select(MapToDto);
    }

    public async Task<UnreadNotificationCountDto> GetUnreadCountAsync(string userId)
    {
        var count = await _context.Notifications
            .CountAsync(n => n.UserId == userId && !n.IsRead);

        return new UnreadNotificationCountDto { UnreadCount = count };
    }

    public async Task<bool> MarkAsReadAsync(Guid notificationId, string userId)
    {
        var notification = await _context.Notifications.FindAsync(notificationId);
        if (notification == null)
        {
            throw new KeyNotFoundException($"Notification with ID '{notificationId}' not found.");
        }

        if (notification.UserId != userId)
        {
            throw new UnauthorizedAccessException("You are not authorized to mark another user's notification as read.");
        }

        notification.IsRead = true;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> MarkAllAsReadAsync(string userId)
    {
        var unreadNotifications = await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ToListAsync();

        foreach (var n in unreadNotifications)
        {
            n.IsRead = true;
        }

        await _context.SaveChangesAsync();
        return true;
    }

    private static NotificationDto MapToDto(Notification n)
    {
        return new NotificationDto
        {
            Id = n.Id,
            Title = n.Title,
            Message = n.Message,
            Type = n.Type,
            IsRead = n.IsRead,
            RelatedIssueId = n.RelatedIssueId,
            TargetLink = n.TargetLink,
            CreatedAt = n.CreatedAt
        };
    }
}
