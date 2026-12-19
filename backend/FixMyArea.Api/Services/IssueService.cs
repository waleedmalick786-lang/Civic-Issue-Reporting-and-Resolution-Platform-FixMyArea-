using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Assignment;
using FixMyArea.Api.Models.Issue;

namespace FixMyArea.Api.Services;

public class IssueService : IIssueService
{
    private readonly ApplicationDbContext _context;
    private readonly IFileStorageService _fileStorageService;
    private readonly INotificationService _notificationService;
    private static readonly SemaphoreSlim _trackingNumberLock = new SemaphoreSlim(1, 1);

    public IssueService(
        ApplicationDbContext context,
        IFileStorageService fileStorageService,
        INotificationService notificationService)
    {
        _context = context;
        _fileStorageService = fileStorageService;
        _notificationService = notificationService;
    }

    public async Task<IEnumerable<IssueDto>> GetIssuesAsync(
        string? category = null,
        IssueStatus? status = null,
        IssuePriority? priority = null,
        string? search = null,
        string? currentUserId = null)
    {
        var query = _context.Issues
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(category))
        {
            var catLower = category.ToLower();
            query = query.Where(i => i.Category.Name.ToLower() == catLower || i.CategoryId.ToString() == category);
        }

        if (status.HasValue)
        {
            query = query.Where(i => i.Status == status.Value);
        }

        if (priority.HasValue)
        {
            query = query.Where(i => i.Priority == priority.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.ToLower();
            query = query.Where(i =>
                i.Title.ToLower().Contains(term) ||
                i.Description.ToLower().Contains(term) ||
                i.TrackingNumber.ToLower().Contains(term) ||
                i.Address.ToLower().Contains(term));
        }

        return await ProjectIssueSummariesAsync(query.OrderByDescending(i => i.CreatedAt), currentUserId);
    }

    public async Task<IssueDto?> GetIssueByIdAsync(Guid id, string? currentUserId = null)
    {
        var issue = await _context.Issues
            .AsNoTracking()
            .AsSplitQuery()
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .Include(i => i.StatusHistory)
            .Include(i => i.Evidence)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (issue == null) return null;

        return MapToDto(issue, currentUserId);
    }

    public async Task<IEnumerable<IssueDto>> GetCitizenIssuesAsync(string citizenId)
    {
        var query = _context.Issues
            .AsNoTracking()
            .Where(i => i.CitizenId == citizenId)
            .OrderByDescending(i => i.CreatedAt);

        return await ProjectIssueSummariesAsync(query, citizenId);
    }

    private static async Task<List<IssueDto>> ProjectIssueSummariesAsync(IQueryable<Issue> query, string? currentUserId)
    {
        return await query
            .Select(i => new IssueDto
            {
                Id = i.Id,
                TrackingNumber = i.TrackingNumber,
                Title = i.Title,
                Description = i.Description,
                Category = i.Category != null ? i.Category.Name : "General",
                CategoryId = i.CategoryId,
                Status = i.Status,
                Priority = i.Priority,
                Latitude = i.Latitude,
                Longitude = i.Longitude,
                Address = i.Address,
                Landmark = i.Landmark,
                CitizenId = i.CitizenId,
                CitizenName = i.Citizen != null ? i.Citizen.FullName : "Citizen",
                CitizenEmail = i.Citizen != null ? (i.Citizen.Email ?? string.Empty) : string.Empty,
                DepartmentId = i.DepartmentId,
                DepartmentName = i.Department != null ? i.Department.Name : null,
                AssignedWorkerId = i.AssignedWorkerId,
                AssignedWorkerName = i.AssignedWorker != null ? i.AssignedWorker.FullName : null,
                RejectionReason = i.RejectionReason,
                UpvotesCount = i.Votes.Count,
                HasUpvoted = !string.IsNullOrEmpty(currentUserId) && i.Votes.Any(v => v.CitizenId == currentUserId),
                FeedbackRating = i.Feedback != null ? i.Feedback.Rating : (int?)null,
                Images = i.Images.Select(img => img.ImagePath).ToList(),
                CreatedAt = i.CreatedAt,
                UpdatedAt = i.UpdatedAt,
                ResolvedAt = i.ResolvedAt
            })
            .ToListAsync();
    }

    public async Task<IssueDto> CreateIssueAsync(string citizenId, CreateIssueDto dto)
    {
        var citizen = await _context.Users.FindAsync(citizenId);
        if (citizen == null)
        {
            throw new KeyNotFoundException("Citizen account not found.");
        }
        if (!citizen.IsActive)
        {
            throw new UnauthorizedAccessException("Account is suspended or inactive.");
        }

        var category = await _context.IssueCategories.FindAsync(dto.CategoryId);
        if (category == null || !category.IsActive)
        {
            throw new InvalidOperationException("Selected category does not exist or is inactive.");
        }

        var uploadedImages = new List<IssueImage>();

        // Handle uploaded image files
        if (dto.ImageFiles != null && dto.ImageFiles.Count > 0)
        {
            foreach (var file in dto.ImageFiles)
            {
                var relativePath = await _fileStorageService.SaveImageAsync(file);
                uploadedImages.Add(new IssueImage { ImagePath = relativePath });
            }
        }

        // Handle Base64 image strings if supplied
        if (dto.Base64Images != null && dto.Base64Images.Count > 0)
        {
            foreach (var base64 in dto.Base64Images)
            {
                if (!string.IsNullOrWhiteSpace(base64))
                {
                    var relativePath = await _fileStorageService.SaveBase64ImageAsync(base64);
                    uploadedImages.Add(new IssueImage { ImagePath = relativePath });
                }
            }
        }

        var matchedDepartmentId = await ResolveDepartmentIdForCategoryAsync(category.Name);

        // Concurrency Protection: Bounded retry loop handling SQL Server unique constraint collisions across processes
        int maxRetries = 5;
        for (int attempt = 1; attempt <= maxRetries; attempt++)
        {
            var trackingNumber = await GenerateTrackingNumberAsync();

            var issue = new Issue
            {
                TrackingNumber = trackingNumber,
                Title = dto.Title,
                Description = dto.Description,
                CategoryId = dto.CategoryId,
                DepartmentId = matchedDepartmentId,
                Status = IssueStatus.Pending,
                Priority = IssuePriority.Medium,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                Address = dto.Address,
                Landmark = dto.Landmark,
                CitizenId = citizenId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                Images = uploadedImages
            };

            issue.StatusHistory.Add(new IssueStatusHistory
            {
                Title = "Issue Reported",
                Description = "Submitted by citizen with location coordinates.",
                Status = IssueStatus.Pending,
                ActorId = citizenId,
                ActorName = citizen.FullName,
                ActorRole = "Citizen",
                Timestamp = DateTime.UtcNow
            });

            try
            {
                _context.Issues.Add(issue);
                await _context.SaveChangesAsync();

                // Trigger Notification: Send confirmation to submitting Citizen
                try
                {
                    await _notificationService.CreateAndSendNotificationAsync(
                        citizenId,
                        $"Report Submitted: {issue.TrackingNumber}",
                        $"Your complaint '{issue.Title}' has been registered and is pending department review.",
                        NotificationType.Info,
                        issue.Id
                    );
                    await _notificationService.NotifySuperAdminsAsync(
                        $"New Complaint: {issue.TrackingNumber}",
                        $"{citizen.FullName} submitted '{issue.Title}' under {category.Name}.",
                        NotificationType.Info,
                        issue.Id,
                        $"/issues/{issue.Id}"
                    );
                }
                catch
                {
                    // Ignore notification delivery failure to keep business operation successful
                }

                return MapToDto(issue, citizenId);
            }
            catch (DbUpdateException) when (attempt < maxRetries)
            {
                _context.Entry(issue).State = EntityState.Detached;
            }
        }

        throw new InvalidOperationException("Failed to generate a unique tracking number after multiple concurrent attempts.");
    }

    public async Task<IssueDto> UpdateIssueAsync(Guid id, string userId, bool isSuperAdmin, UpdateIssueDto dto)
    {
        var issue = await _context.Issues
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .Include(i => i.StatusHistory)
            .Include(i => i.Evidence)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (issue == null)
        {
            throw new KeyNotFoundException("Issue not found.");
        }

        if (issue.CitizenId != userId && !isSuperAdmin)
        {
            throw new UnauthorizedAccessException("You are not authorized to edit this complaint.");
        }

        issue.Title = dto.Title;
        issue.Description = dto.Description;
        issue.Landmark = dto.Landmark;
        issue.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapToDto(issue, userId);
    }

    private async Task<string> GenerateTrackingNumberAsync()
    {
        await _trackingNumberLock.WaitAsync();
        try
        {
            var year = DateTime.UtcNow.Year;
            var prefix = $"FMA-{year}-";

            var trackingNumbers = await _context.Issues
                .Where(i => i.TrackingNumber.StartsWith(prefix))
                .Select(i => i.TrackingNumber)
                .ToListAsync();

            int maxSeq = 0;
            foreach (var t in trackingNumbers)
            {
                if (!string.IsNullOrEmpty(t) && t.Length >= prefix.Length)
                {
                    var numPart = t.Substring(prefix.Length);
                    if (int.TryParse(numPart, out var num) && num > maxSeq)
                    {
                        maxSeq = num;
                    }
                }
            }

            int nextSeq = maxSeq + 1;
            return $"{prefix}{nextSeq:D4}";
        }
        finally
        {
            _trackingNumberLock.Release();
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
            Evidence = issue.Evidence != null
                ? new IssueEvidenceDto
                {
                    BeforeImageUrl = issue.Evidence.BeforeImagePath,
                    AfterImageUrl = issue.Evidence.AfterImagePath,
                    Notes = issue.Evidence.Notes,
                    UploadedAt = issue.Evidence.UploadedAt,
                    UploadedBy = issue.AssignedWorker?.FullName ?? issue.Evidence.UploadedByWorkerId
                }
                : null,
            Timeline = issue.StatusHistory?
                .OrderBy(h => h.Timestamp)
                .Select(h => new IssueTimelineEventDto
                {
                    Id = h.Id,
                    Title = h.Title,
                    Description = h.Description,
                    Status = h.Status,
                    Timestamp = h.Timestamp,
                    ActorName = h.ActorName,
                    ActorRole = h.ActorRole
                })
                .ToList() ?? new List<IssueTimelineEventDto>(),
            CreatedAt = issue.CreatedAt,
            UpdatedAt = issue.UpdatedAt,
            ResolvedAt = issue.ResolvedAt
        };
    }

    private async Task<int?> ResolveDepartmentIdForCategoryAsync(string categoryName)
    {
        if (string.IsNullOrWhiteSpace(categoryName)) return null;

        var stopWords = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "and", "the", "for", "with" };
        var keywords = categoryName
            .Split(new[] { ' ', '&', ',', '/', '-', '_' }, StringSplitOptions.RemoveEmptyEntries)
            .Where(w => w.Length >= 3 && !stopWords.Contains(w))
            .ToList();

        if (keywords.Count == 0) return null;

        var activeDepts = await _context.Departments
            .AsNoTracking()
            .Where(d => d.IsActive)
            .OrderBy(d => d.Id)
            .Select(d => new { d.Id, d.Name, d.Code })
            .ToListAsync();

        foreach (var kw in keywords)
        {
            var match = activeDepts.FirstOrDefault(d =>
                d.Name.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                d.Code.Contains(kw, StringComparison.OrdinalIgnoreCase));
            if (match != null) return match.Id;
        }

        return null;
    }
}
