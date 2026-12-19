using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Assignments;
using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Assignment;
using FixMyArea.Api.Models.Issue;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Services;

public class WorkerWorkflowService : IWorkerWorkflowService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IFileStorageService _fileStorageService;
    private readonly INotificationService _notificationService;

    public WorkerWorkflowService(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        IFileStorageService fileStorageService,
        INotificationService notificationService)
    {
        _context = context;
        _userManager = userManager;
        _fileStorageService = fileStorageService;
        _notificationService = notificationService;
    }

    public async Task<IEnumerable<IssueDto>> GetAssignedWorkerTasksAsync(string workerUserId)
    {
        var tasks = await _context.Issues
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .Where(i => i.AssignedWorkerId == workerUserId && i.Status != IssueStatus.Resolved && i.Status != IssueStatus.Closed)
            .OrderByDescending(i => i.UpdatedAt)
            .ToListAsync();

        return tasks.Select(t => MapToDto(t, workerUserId));
    }

    public async Task<IssueDto> UpdateTaskProgressAsync(Guid issueId, string workerUserId, bool isSuperAdmin, UpdateTaskProgressDto dto)
    {
        var worker = await GetActiveAuthorizedWorkerAsync(workerUserId, isSuperAdmin);
        var issue = await GetWorkerIssueEntityAsync(issueId);

        // Security check: Verify task is assigned to active worker in matching department
        ValidateWorkerTaskAccess(worker, issue, isSuperAdmin);

        if (issue.Status == IssueStatus.Resolved || issue.Status == IssueStatus.Closed || issue.Status == IssueStatus.Rejected)
        {
            throw new InvalidOperationException($"Cannot update progress for a complaint that is already '{issue.Status}'.");
        }

        if (dto.Status == IssueStatus.Resolved)
        {
            throw new InvalidOperationException("To mark a task as Resolved, evidence proof photos must be submitted via /api/issues/{id}/evidence.");
        }

        if (dto.Status == IssueStatus.Closed || dto.Status == IssueStatus.Rejected || dto.Status == IssueStatus.Pending || dto.Status == IssueStatus.UnderReview)
        {
            throw new InvalidOperationException($"Workers cannot transition task progress directly to '{dto.Status}'.");
        }

        issue.Status = dto.Status;
        issue.UpdatedAt = DateTime.UtcNow;

        _context.IssueStatusHistories.Add(new IssueStatusHistory
        {
            Id = Guid.NewGuid(),
            IssueId = issue.Id,
            Title = $"Worker Progress Note ({dto.Status})",
            Description = dto.Notes,
            Status = dto.Status,
            ActorId = workerUserId,
            ActorName = worker.FullName,
            ActorRole = isSuperAdmin ? "SuperAdmin" : "FieldWorker",
            Timestamp = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();

        // Notification: Notify original citizen
        try
        {
            await _notificationService.CreateAndSendNotificationAsync(
                issue.CitizenId,
                $"Status Update: {issue.TrackingNumber}",
                $"Field worker updated status to '{dto.Status}'. Notes: {dto.Notes}",
                NotificationType.Info,
                issue.Id
            );
        }
        catch
        {
            // Ignore notification error
        }

        return MapToDto(issue, workerUserId);
    }

    public async Task<IssueDto> SubmitTaskEvidenceAsync(Guid issueId, string workerUserId, bool isSuperAdmin, SubmitTaskEvidenceDto dto)
    {
        var worker = await GetActiveAuthorizedWorkerAsync(workerUserId, isSuperAdmin);
        var issue = await GetWorkerIssueEntityAsync(issueId);

        ValidateWorkerTaskAccess(worker, issue, isSuperAdmin);

        if (issue.Status == IssueStatus.Rejected || issue.Status == IssueStatus.Closed)
        {
            throw new InvalidOperationException($"Cannot submit completion evidence for a task with status '{issue.Status}'.");
        }

        if (string.IsNullOrWhiteSpace(dto.Notes))
        {
            throw new ArgumentException("Completion notes are mandatory when submitting work evidence.");
        }

        string? beforePath = null;
        string? afterPath = null;

        // Process Before image
        if (dto.BeforeImageFile != null)
        {
            beforePath = await _fileStorageService.SaveImageAsync(dto.BeforeImageFile);
        }
        else if (!string.IsNullOrWhiteSpace(dto.BeforeBase64))
        {
            beforePath = await _fileStorageService.SaveBase64ImageAsync(dto.BeforeBase64);
        }

        // Process After image
        if (dto.AfterImageFile != null)
        {
            afterPath = await _fileStorageService.SaveImageAsync(dto.AfterImageFile);
        }
        else if (!string.IsNullOrWhiteSpace(dto.AfterBase64))
        {
            afterPath = await _fileStorageService.SaveBase64ImageAsync(dto.AfterBase64);
        }

        if (string.IsNullOrEmpty(beforePath) && string.IsNullOrEmpty(afterPath))
        {
            throw new ArgumentException("At least one valid resolution evidence photo (before or after repair) is required to resolve a task.");
        }

        var existingEvidence = await _context.IssueEvidences.FirstOrDefaultAsync(e => e.IssueId == issue.Id);

        if (existingEvidence == null)
        {
            var newEvidence = new IssueEvidence
            {
                Id = Guid.NewGuid(),
                IssueId = issue.Id,
                BeforeImagePath = beforePath ?? issue.Images.FirstOrDefault()?.ImagePath,
                AfterImagePath = afterPath ?? beforePath,
                Notes = dto.Notes,
                UploadedByWorkerId = workerUserId,
                UploadedAt = DateTime.UtcNow
            };
            _context.IssueEvidences.Add(newEvidence);
            issue.Evidence = newEvidence;
        }
        else
        {
            existingEvidence.BeforeImagePath = beforePath ?? existingEvidence.BeforeImagePath ?? issue.Images.FirstOrDefault()?.ImagePath;
            existingEvidence.AfterImagePath = afterPath ?? existingEvidence.AfterImagePath;
            existingEvidence.Notes = dto.Notes;
            existingEvidence.UploadedByWorkerId = workerUserId;
            existingEvidence.UploadedAt = DateTime.UtcNow;
        }

        issue.Status = IssueStatus.Resolved;
        issue.ResolvedAt = DateTime.UtcNow;
        issue.UpdatedAt = DateTime.UtcNow;

        // Only mark worker Available when no other active (Assigned or InProgress) tasks remain
        var targetWorkerId = issue.AssignedWorkerId ?? worker.Id;
        var hasOtherActiveTasks = await _context.Issues
            .AsNoTracking()
            .AnyAsync(i => i.Id != issue.Id &&
                           i.AssignedWorkerId == targetWorkerId &&
                           (i.Status == IssueStatus.Assigned || i.Status == IssueStatus.InProgress));

        var assignedWorkerEntity = string.Equals(targetWorkerId, worker.Id, StringComparison.Ordinal)
            ? worker
            : await _context.Users.FindAsync(targetWorkerId);

        if (assignedWorkerEntity != null)
        {
            assignedWorkerEntity.WorkerStatus = hasOtherActiveTasks
                ? WorkerStatus.OnTask
                : WorkerStatus.Available;
        }

        _context.IssueStatusHistories.Add(new IssueStatusHistory
        {
            Id = Guid.NewGuid(),
            IssueId = issue.Id,
            Title = "Work Completed & Evidence Uploaded",
            Description = dto.Notes,
            Status = IssueStatus.Resolved,
            ActorId = workerUserId,
            ActorName = worker.FullName,
            ActorRole = isSuperAdmin ? "SuperAdmin" : "FieldWorker",
            Timestamp = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();

        // Notification: Notify original citizen that issue is Resolved
        try
        {
            await _notificationService.CreateAndSendNotificationAsync(
                issue.CitizenId,
                $"Issue Resolved! {issue.TrackingNumber}",
                $"Your reported issue '{issue.Title}' has been fixed with photo evidence proof. Click to view details and provide rating feedback.",
                NotificationType.Success,
                issue.Id,
                $"/citizen/my-reports/{issue.Id}"
            );
            await _notificationService.NotifySuperAdminsAsync(
                $"Complaint Resolved: {issue.TrackingNumber}",
                $"{worker.FullName} resolved '{issue.Title}' and uploaded before/after evidence.",
                NotificationType.Success,
                issue.Id,
                $"/issues/{issue.Id}"
            );
        }
        catch
        {
            // Ignore notification failure
        }

        return MapToDto(issue, workerUserId);
    }

    public async Task<IEnumerable<IssueDto>> GetWorkerCompletionHistoryAsync(string workerUserId)
    {
        var history = await _context.Issues
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .Include(i => i.Feedback)
            .Where(i => i.AssignedWorkerId == workerUserId && (i.Status == IssueStatus.Resolved || i.Status == IssueStatus.Closed))
            .OrderByDescending(i => i.ResolvedAt ?? i.UpdatedAt)
            .ToListAsync();

        return history.Select(h => MapToDto(h, workerUserId));
    }

    private async Task<Issue> GetWorkerIssueEntityAsync(Guid issueId)
    {
        var issue = await _context.Issues
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .Include(i => i.StatusHistory)
            .FirstOrDefaultAsync(i => i.Id == issueId);

        if (issue == null)
        {
            throw new KeyNotFoundException($"Task with ID '{issueId}' not found.");
        }

        return issue;
    }

    private async Task<ApplicationUser> GetActiveAuthorizedWorkerAsync(string workerUserId, bool isSuperAdmin)
    {
        var worker = await _context.Users.FindAsync(workerUserId);
        if (worker == null)
        {
            throw new KeyNotFoundException("Field worker account not found.");
        }

        if (!worker.IsActive)
        {
            throw new UnauthorizedAccessException("Account is suspended or inactive.");
        }

        if (!isSuperAdmin && !await _userManager.IsInRoleAsync(worker, "FieldWorker"))
        {
            throw new UnauthorizedAccessException("User is not authorized as a FieldWorker.");
        }

        return worker;
    }

    private static void ValidateWorkerTaskAccess(ApplicationUser worker, Issue issue, bool isSuperAdmin)
    {
        if (isSuperAdmin) return;

        if (string.IsNullOrEmpty(issue.AssignedWorkerId))
        {
            throw new InvalidOperationException("Task is not assigned to any field worker.");
        }

        if (!string.Equals(issue.AssignedWorkerId, worker.Id, StringComparison.Ordinal))
        {
            throw new UnauthorizedAccessException("You are not authorized to update a task assigned to another worker.");
        }

        if (issue.DepartmentId.HasValue && worker.DepartmentId != issue.DepartmentId)
        {
            throw new UnauthorizedAccessException("You are not authorized to update tasks outside your assigned department.");
        }
    }

    private static IssueDto MapToDto(Issue issue, string? currentUserId = null)
    {
        return new IssueDto
        {
            Id = issue.Id,
            TrackingNumber = issue.TrackingNumber,
            Title = issue.Title,
            Description = issue.Description,
            Category = issue.Category?.Name ?? "General",
            CategoryId = issue.CategoryId,
            Status = issue.Status,
            Priority = issue.Priority,
            Latitude = issue.Latitude,
            Longitude = issue.Longitude,
            Address = issue.Address,
            Landmark = issue.Landmark,
            CitizenId = issue.CitizenId,
            CitizenName = issue.Citizen?.FullName ?? "Citizen",
            CitizenEmail = issue.Citizen?.Email ?? string.Empty,
            DepartmentId = issue.DepartmentId,
            DepartmentName = issue.Department?.Name,
            AssignedWorkerId = issue.AssignedWorkerId,
            AssignedWorkerName = issue.AssignedWorker?.FullName,
            RejectionReason = issue.RejectionReason,
            UpvotesCount = issue.Votes?.Count ?? 0,
            HasUpvoted = !string.IsNullOrEmpty(currentUserId) && (issue.Votes?.Any(v => v.CitizenId == currentUserId) ?? false),
            FeedbackRating = issue.Feedback?.Rating,
            Images = issue.Images?.Select(img => img.ImagePath).ToList() ?? new List<string>(),
            CreatedAt = issue.CreatedAt,
            UpdatedAt = issue.UpdatedAt,
            ResolvedAt = issue.ResolvedAt
        };
    }
}
