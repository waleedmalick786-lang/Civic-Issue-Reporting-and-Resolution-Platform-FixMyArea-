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

public class DepartmentWorkflowService : IDepartmentWorkflowService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly INotificationService _notificationService;

    public DepartmentWorkflowService(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        INotificationService notificationService)
    {
        _context = context;
        _userManager = userManager;
        _notificationService = notificationService;
    }

    public async Task<IEnumerable<IssueDto>> GetIncomingDepartmentIssuesAsync(string officerUserId, bool isSuperAdmin)
    {
        var officer = await _context.Users.FindAsync(officerUserId);
        if (officer == null)
        {
            throw new KeyNotFoundException("Officer account not found.");
        }

        var query = _context.Issues
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .AsQueryable();

        // If DepartmentOfficer, strictly restrict to officer's assigned DepartmentId
        if (!isSuperAdmin)
        {
            if (!officer.DepartmentId.HasValue)
            {
                throw new InvalidOperationException("Department officer is not assigned to any municipal department.");
            }

            query = query.Where(i => i.DepartmentId == officer.DepartmentId.Value);
        }

        var issues = await query.OrderByDescending(i => i.CreatedAt).ToListAsync();
        return issues.Select(i => MapToDto(i, officerUserId));
    }

    public async Task<IssueDto> ApproveIssueAsync(Guid issueId, string officerUserId, bool isSuperAdmin, ApproveIssueDto dto)
    {
        var officer = await _context.Users.FindAsync(officerUserId);
        if (officer == null)
        {
            throw new KeyNotFoundException("Officer account not found.");
        }

        var issue = await GetIssueEntityAsync(issueId);

        // Security check: Officer department restriction
        ValidateOfficerDepartmentAccess(officer, issue, isSuperAdmin);

        // Workflow check: Valid status transitions
        if (issue.Status != IssueStatus.Pending && issue.Status != IssueStatus.UnderReview)
        {
            throw new InvalidOperationException($"Cannot approve issue in current status '{issue.Status}'. Valid initial status is Pending or UnderReview.");
        }

        // Auto-assign issue to officer's department if unassigned
        if (!issue.DepartmentId.HasValue && officer.DepartmentId.HasValue)
        {
            issue.DepartmentId = officer.DepartmentId;
        }

        if (dto.Priority.HasValue)
        {
            issue.Priority = dto.Priority.Value;
        }

        issue.Status = IssueStatus.Approved;
        issue.UpdatedAt = DateTime.UtcNow;

        // Save status transition history
        _context.IssueStatusHistories.Add(new IssueStatusHistory
        {
            Id = Guid.NewGuid(),
            IssueId = issue.Id,
            Title = "Issue Approved",
            Description = dto.Notes ?? "Complaint reviewed and approved for department dispatch.",
            Status = IssueStatus.Approved,
            ActorId = officerUserId,
            ActorName = officer.FullName,
            ActorRole = isSuperAdmin ? "SuperAdmin" : "DepartmentOfficer",
            Timestamp = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();

        // Notification: Notify original citizen about approval
        try
        {
            await _notificationService.CreateAndSendNotificationAsync(
                issue.CitizenId,
                $"Complaint Approved: {issue.TrackingNumber}",
                $"Your report '{issue.Title}' has been reviewed and approved for worker assignment.",
                NotificationType.Success,
                issue.Id
            );
        }
        catch
        {
            // Ignore notification failure
        }

        return MapToDto(issue, officerUserId);
    }

    public async Task<IssueDto> RejectIssueAsync(Guid issueId, string officerUserId, bool isSuperAdmin, RejectIssueDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.RejectionReason))
        {
            throw new ArgumentException("Rejection reason is mandatory.");
        }

        var officer = await _context.Users.FindAsync(officerUserId);
        if (officer == null)
        {
            throw new KeyNotFoundException("Officer account not found.");
        }

        var issue = await GetIssueEntityAsync(issueId);

        ValidateOfficerDepartmentAccess(officer, issue, isSuperAdmin);

        if (issue.Status == IssueStatus.Resolved || issue.Status == IssueStatus.Closed)
        {
            throw new InvalidOperationException($"Cannot reject an issue that is already '{issue.Status}'.");
        }

        issue.Status = IssueStatus.Rejected;
        issue.RejectionReason = dto.RejectionReason;
        issue.UpdatedAt = DateTime.UtcNow;

        _context.IssueStatusHistories.Add(new IssueStatusHistory
        {
            Id = Guid.NewGuid(),
            IssueId = issue.Id,
            Title = "Issue Rejected",
            Description = $"Rejection reason: {dto.RejectionReason}",
            Status = IssueStatus.Rejected,
            ActorId = officerUserId,
            ActorName = officer.FullName,
            ActorRole = isSuperAdmin ? "SuperAdmin" : "DepartmentOfficer",
            Timestamp = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();

        // Notification: Notify citizen about rejection
        try
        {
            await _notificationService.CreateAndSendNotificationAsync(
                issue.CitizenId,
                $"Complaint Status Update: {issue.TrackingNumber}",
                $"Your report '{issue.Title}' was rejected. Reason: {dto.RejectionReason}",
                NotificationType.Warning,
                issue.Id
            );
            await _notificationService.NotifySuperAdminsAsync(
                $"Complaint Rejected: {issue.TrackingNumber}",
                $"'{issue.Title}' was rejected by {officer.FullName}. Reason: {dto.RejectionReason}",
                NotificationType.Warning,
                issue.Id,
                $"/issues/{issue.Id}",
                isSuperAdmin ? officerUserId : null
            );
        }
        catch
        {
            // Ignore notification failure
        }

        return MapToDto(issue, officerUserId);
    }

    public async Task<IssueDto> AssignWorkerTaskAsync(Guid issueId, string officerUserId, bool isSuperAdmin, AssignWorkerTaskDto dto)
    {
        var officer = await _context.Users.FindAsync(officerUserId);
        if (officer == null)
        {
            throw new KeyNotFoundException("Officer account not found.");
        }

        var issue = await GetIssueEntityAsync(issueId);

        ValidateOfficerDepartmentAccess(officer, issue, isSuperAdmin);

        if (issue.Status == IssueStatus.Resolved || issue.Status == IssueStatus.Closed || issue.Status == IssueStatus.Rejected)
        {
            throw new InvalidOperationException($"Cannot assign a worker to a complaint with status '{issue.Status}'.");
        }

        // Fetch worker and validate department & active status
        var worker = await _context.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == dto.WorkerId);

        if (worker == null)
        {
            throw new KeyNotFoundException("Selected field worker not found.");
        }

        if (!worker.IsActive)
        {
            throw new InvalidOperationException($"Cannot assign task: Field worker '{worker.FullName}' account is inactive.");
        }

        var isWorkerInRole = await _userManager.IsInRoleAsync(worker, "FieldWorker");
        if (!isWorkerInRole)
        {
            throw new InvalidOperationException($"Specified user '{worker.FullName}' is not a FieldWorker.");
        }

        // Prevent assigning worker from another department
        if (issue.DepartmentId.HasValue && worker.DepartmentId != issue.DepartmentId)
        {
            throw new InvalidOperationException($"Field worker '{worker.FullName}' belongs to department '{worker.Department?.Name ?? "Unassigned"}' and cannot be assigned to issue under department '{issue.Department?.Name}'.");
        }

        // Prevent duplicate assignment to the same worker on an already active assignment
        if ((issue.Status == IssueStatus.Assigned || issue.Status == IssueStatus.InProgress) &&
            string.Equals(issue.AssignedWorkerId, worker.Id, StringComparison.Ordinal))
        {
            throw new InvalidOperationException($"Field worker '{worker.FullName}' is already assigned to this complaint.");
        }

        if (!issue.DepartmentId.HasValue && worker.DepartmentId.HasValue)
        {
            issue.DepartmentId = worker.DepartmentId;
        }

        if (dto.Priority.HasValue)
        {
            issue.Priority = dto.Priority.Value;
        }

        var previousWorkerId = issue.AssignedWorkerId;

        issue.AssignedWorkerId = worker.Id;
        issue.Status = IssueStatus.Assigned;
        issue.UpdatedAt = DateTime.UtcNow;

        worker.WorkerStatus = WorkerStatus.OnTask;

        // If reassigning from a previous worker, recalculate their availability
        if (!string.IsNullOrEmpty(previousWorkerId) && !string.Equals(previousWorkerId, worker.Id, StringComparison.Ordinal))
        {
            var hasOtherActiveTasks = await _context.Issues
                .AsNoTracking()
                .AnyAsync(i => i.Id != issue.Id &&
                               i.AssignedWorkerId == previousWorkerId &&
                               (i.Status == IssueStatus.Assigned || i.Status == IssueStatus.InProgress));

            if (!hasOtherActiveTasks)
            {
                var previousWorker = await _context.Users.FindAsync(previousWorkerId);
                if (previousWorker != null)
                {
                    previousWorker.WorkerStatus = WorkerStatus.Available;
                }
            }
        }

        _context.IssueStatusHistories.Add(new IssueStatusHistory
        {
            Id = Guid.NewGuid(),
            IssueId = issue.Id,
            Title = "Field Worker Dispatched",
            Description = dto.Notes ?? $"Task assigned to field worker {worker.FullName}.",
            Status = IssueStatus.Assigned,
            ActorId = officerUserId,
            ActorName = officer.FullName,
            ActorRole = isSuperAdmin ? "SuperAdmin" : "DepartmentOfficer",
            Timestamp = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();

        // Notification: Notify assigned worker
        try
        {
            await _notificationService.CreateAndSendNotificationAsync(
                worker.Id,
                $"New Task Assigned: {issue.TrackingNumber}",
                $"You have been assigned to repair '{issue.Title}' at '{issue.Address}'.",
                NotificationType.Alert,
                issue.Id,
                $"/worker/task-details?id={issue.Id}"
            );
        }
        catch
        {
            // Ignore notification failure
        }

        return MapToDto(issue, officerUserId);
    }

    private async Task<Issue> GetIssueEntityAsync(Guid issueId)
    {
        var issue = await _context.Issues
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .FirstOrDefaultAsync(i => i.Id == issueId);

        if (issue == null)
        {
            throw new KeyNotFoundException($"Issue with ID '{issueId}' not found.");
        }

        return issue;
    }

    private static void ValidateOfficerDepartmentAccess(ApplicationUser officer, Issue issue, bool isSuperAdmin)
    {
        if (isSuperAdmin) return;

        if (!officer.DepartmentId.HasValue)
        {
            throw new UnauthorizedAccessException("Department officer is not assigned to any municipal department.");
        }

        if (!issue.DepartmentId.HasValue || issue.DepartmentId.Value != officer.DepartmentId.Value)
        {
            throw new UnauthorizedAccessException("You are not authorized to manage complaints that are not assigned to your department.");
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
            Images = issue.Images?.Select(img => img.ImagePath).ToList() ?? new List<string>(),
            CreatedAt = issue.CreatedAt,
            UpdatedAt = issue.UpdatedAt,
            ResolvedAt = issue.ResolvedAt
        };
    }
}
