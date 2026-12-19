using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Feedback;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Feedback;

namespace FixMyArea.Api.Services;

public class FeedbackService : IFeedbackService
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public FeedbackService(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<FeedbackDto> SubmitFeedbackAsync(Guid issueId, string citizenUserId, SubmitFeedbackDto dto)
    {
        var issue = await _context.Issues.FindAsync(issueId);
        if (issue == null)
        {
            throw new KeyNotFoundException($"Issue with ID '{issueId}' not found.");
        }

        // Security Check 1: Only the original citizen can provide feedback
        if (issue.CitizenId != citizenUserId)
        {
            throw new UnauthorizedAccessException("Only the citizen who originally reported this complaint can provide resolution feedback.");
        }

        // Workflow Check: Issue must be Resolved or Closed
        if (issue.Status != IssueStatus.Resolved && issue.Status != IssueStatus.Closed)
        {
            throw new InvalidOperationException($"Feedback can only be submitted for resolved or closed complaints. Current status is '{issue.Status}'.");
        }

        // Unique Constraint Check: Enforce 1 feedback per issue
        var existingFeedback = await _context.CitizenFeedbacks.FirstOrDefaultAsync(f => f.IssueId == issueId);
        if (existingFeedback != null)
        {
            throw new InvalidOperationException("Feedback has already been submitted for this complaint.");
        }

        var citizen = await _context.Users.FindAsync(citizenUserId);

        var feedback = new CitizenFeedback
        {
            Id = Guid.NewGuid(),
            IssueId = issueId,
            CitizenId = citizenUserId,
            CitizenName = citizen?.FullName ?? "Citizen",
            Rating = dto.Rating,
            Category = dto.Category,
            FeedbackText = dto.FeedbackText,
            CreatedAt = DateTime.UtcNow
        };

        _context.CitizenFeedbacks.Add(feedback);
        await _context.SaveChangesAsync();

        try
        {
            await _notificationService.NotifySuperAdminsAsync(
                $"Citizen Feedback Received: {issue.TrackingNumber}",
                $"{feedback.CitizenName} rated '{issue.Title}' {feedback.Rating}/5 stars ({feedback.Category}).",
                NotificationType.Info,
                issue.Id,
                $"/issues/{issue.Id}"
            );
        }
        catch
        {
            // Ignore notification failure
        }

        return MapToDto(feedback);
    }

    public async Task<FeedbackDto?> GetIssueFeedbackAsync(Guid issueId)
    {
        var feedback = await _context.CitizenFeedbacks
            .FirstOrDefaultAsync(f => f.IssueId == issueId);

        if (feedback == null) return null;

        return MapToDto(feedback);
    }

    public async Task<IEnumerable<FeedbackDto>> GetAllFeedbackAsync()
    {
        var feedbacks = await _context.CitizenFeedbacks
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        return feedbacks.Select(MapToDto);
    }

    private static FeedbackDto MapToDto(CitizenFeedback f)
    {
        return new FeedbackDto
        {
            Id = f.Id,
            IssueId = f.IssueId,
            CitizenId = f.CitizenId,
            CitizenName = f.CitizenName,
            Rating = f.Rating,
            Category = f.Category,
            FeedbackText = f.FeedbackText,
            CreatedAt = f.CreatedAt
        };
    }
}
