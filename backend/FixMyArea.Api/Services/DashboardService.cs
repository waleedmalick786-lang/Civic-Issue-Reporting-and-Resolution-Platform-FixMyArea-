using System.Globalization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Dashboard;
using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Issue;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Services;

public class DashboardService : IDashboardService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public DashboardService(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<CitizenDashboardDto> GetCitizenDashboardAsync(string citizenUserId)
    {
        var baseQuery = _context.Issues
            .AsNoTracking()
            .Where(i => i.CitizenId == citizenUserId);

        var total = await baseQuery.CountAsync();
        var pending = await baseQuery.CountAsync(i => i.Status == IssueStatus.Pending);
        var inProgress = await baseQuery.CountAsync(i => i.Status == IssueStatus.InProgress || i.Status == IssueStatus.Assigned || i.Status == IssueStatus.UnderReview);
        var resolved = await baseQuery.CountAsync(i => i.Status == IssueStatus.Resolved);

        var recentIssuesEntities = await baseQuery
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .OrderByDescending(i => i.CreatedAt)
            .Take(5)
            .ToListAsync();

        return new CitizenDashboardDto
        {
            TotalReports = total,
            PendingReports = pending,
            InProgressReports = inProgress,
            ResolvedReports = resolved,
            RecentIssues = recentIssuesEntities.Select(i => MapToIssueDto(i, citizenUserId)).ToList()
        };
    }

    public async Task<OfficerDashboardDto> GetOfficerDashboardAsync(string officerUserId)
    {
        var officer = await _context.Users.FindAsync(officerUserId);
        if (officer == null)
        {
            throw new KeyNotFoundException("Department officer profile not found.");
        }

        var deptId = officer.DepartmentId;

        var baseQuery = _context.Issues
            .AsNoTracking()
            .Where(i => deptId.HasValue && i.DepartmentId == deptId.Value);

        var total = await baseQuery.CountAsync();
        var incoming = await baseQuery.CountAsync(i => i.Status == IssueStatus.Pending);
        var pending = await baseQuery.CountAsync(i => i.Status == IssueStatus.Pending || i.Status == IssueStatus.UnderReview);
        var inProgress = await baseQuery.CountAsync(i => i.Status == IssueStatus.InProgress || i.Status == IssueStatus.Assigned);
        var resolved = await baseQuery.CountAsync(i => i.Status == IssueStatus.Resolved);
        var assigned = await baseQuery.CountAsync(i => i.Status == IssueStatus.Assigned);

        int activeWorkersCount = 0;
        if (deptId.HasValue)
        {
            var deptWorkers = await _context.Users
                .Where(u => u.DepartmentId == deptId.Value && u.IsActive)
                .ToListAsync();

            foreach (var w in deptWorkers)
            {
                if (await _userManager.IsInRoleAsync(w, "FieldWorker"))
                {
                    activeWorkersCount++;
                }
            }
        }

        var recentDepartmentEntities = await baseQuery
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .OrderByDescending(i => i.CreatedAt)
            .Take(5)
            .ToListAsync();

        var resolvedTimes = await baseQuery
            .Where(i => i.ResolvedAt.HasValue)
            .Select(i => new { i.CreatedAt, ResolvedAt = i.ResolvedAt!.Value })
            .ToListAsync();

        double? avgResolutionDays = null;
        int slaCompliancePct = 0;
        if (resolvedTimes.Count > 0)
        {
            var durations = resolvedTimes.Select(x => Math.Max(0, (x.ResolvedAt - x.CreatedAt).TotalDays)).ToList();
            avgResolutionDays = Math.Round(durations.Average(), 1);
            var withinSla = durations.Count(d => d <= 3.0);
            slaCompliancePct = (int)Math.Round(withinSla * 100.0 / resolvedTimes.Count);
        }

        var monthlyTrends = deptId.HasValue
            ? await Get12MonthTrendsAsync(deptId.Value)
            : new List<MonthlyTrendDto>();

        return new OfficerDashboardDto
        {
            TotalDepartmentIssues = total,
            IncomingIssues = incoming,
            PendingIssues = pending,
            InProgressIssues = inProgress,
            ResolvedIssues = resolved,
            AssignedTasks = assigned,
            ActiveWorkers = activeWorkersCount,
            AverageResolutionDays = avgResolutionDays,
            SlaCompliancePercentage = slaCompliancePct,
            MonthlyIssueTrends = monthlyTrends,
            RecentDepartmentIssues = recentDepartmentEntities.Select(i => MapToIssueDto(i, officerUserId)).ToList()
        };
    }

    public async Task<WorkerDashboardDto> GetWorkerDashboardAsync(string workerUserId)
    {
        var baseQuery = _context.Issues
            .AsNoTracking()
            .Where(i => i.AssignedWorkerId == workerUserId);

        var totalAssigned = await baseQuery.CountAsync();
        var pending = await baseQuery.CountAsync(i => i.Status == IssueStatus.Assigned);
        var inProgress = await baseQuery.CountAsync(i => i.Status == IssueStatus.InProgress);
        var completed = await baseQuery.CountAsync(i => i.Status == IssueStatus.Resolved || i.Status == IssueStatus.Closed);

        var recentAssignedEntities = await baseQuery
            .Include(i => i.Category)
            .Include(i => i.Citizen)
            .Include(i => i.Department)
            .Include(i => i.AssignedWorker)
            .Include(i => i.Images)
            .Include(i => i.Votes)
            .OrderByDescending(i => i.UpdatedAt)
            .Take(5)
            .ToListAsync();

        return new WorkerDashboardDto
        {
            TotalAssignedTasks = totalAssigned,
            PendingTasks = pending,
            InProgressTasks = inProgress,
            CompletedTasks = completed,
            RecentAssignedTasks = recentAssignedEntities.Select(i => MapToIssueDto(i, workerUserId)).ToList()
        };
    }

    public async Task<AdminDashboardDto> GetAdminDashboardAsync()
    {
        // 1. Role-based user counts via direct SQL COUNT queries
        int totalCitizens = await CountActiveUsersInRoleAsync("Citizen");
        int totalOfficers = await CountActiveUsersInRoleAsync("DepartmentOfficer");
        int totalWorkers = await CountActiveUsersInRoleAsync("FieldWorker");

        int totalDepartments = await _context.Departments.AsNoTracking().CountAsync(d => d.IsActive);

        // 2. Issue counts
        var issuesQuery = _context.Issues.AsNoTracking();
        int totalIssues = await issuesQuery.CountAsync();
        int pendingIssues = await issuesQuery.CountAsync(i => i.Status == IssueStatus.Pending || i.Status == IssueStatus.UnderReview);
        int inProgressIssues = await issuesQuery.CountAsync(i => i.Status == IssueStatus.InProgress || i.Status == IssueStatus.Assigned);
        int resolvedIssues = await issuesQuery.CountAsync(i => i.Status == IssueStatus.Resolved || i.Status == IssueStatus.Closed);
        int rejectedIssues = await issuesQuery.CountAsync(i => i.Status == IssueStatus.Rejected);

        // 3. Category Breakdown
        var categoryGrouped = await issuesQuery
            .GroupBy(i => i.Category.Name)
            .Select(g => new CategoryStatDto
            {
                CategoryName = g.Key ?? "General",
                IssueCount = g.Count()
            })
            .ToListAsync();

        // 4. Status Distribution
        var statusGrouped = await issuesQuery
            .GroupBy(i => i.Status)
            .Select(g => new CategoryStatDto
            {
                CategoryName = g.Key.ToString(),
                IssueCount = g.Count()
            })
            .ToListAsync();

        // 5. Calculate exact 12-month trend data for Recharts
        var monthlyTrends = await Get12MonthTrendsAsync();

        return new AdminDashboardDto
        {
            TotalCitizens = totalCitizens,
            TotalDepartmentOfficers = totalOfficers,
            TotalFieldWorkers = totalWorkers,
            TotalDepartments = totalDepartments,
            TotalIssues = totalIssues,
            PendingIssues = pendingIssues,
            InProgressIssues = inProgressIssues,
            ResolvedIssues = resolvedIssues,
            RejectedIssues = rejectedIssues,
            CategoryBreakdown = categoryGrouped,
            StatusDistribution = statusGrouped,
            MonthlyIssueTrends = monthlyTrends
        };
    }

    private Task<int> CountActiveUsersInRoleAsync(string roleName)
    {
        return (from userRole in _context.UserRoles.AsNoTracking()
                join role in _context.Roles.AsNoTracking() on userRole.RoleId equals role.Id
                join user in _context.Users.AsNoTracking() on userRole.UserId equals user.Id
                where role.Name == roleName && user.IsActive
                select userRole.UserId)
            .CountAsync();
    }

    private async Task<List<MonthlyTrendDto>> Get12MonthTrendsAsync(int? departmentId = null)
    {
        var result = new List<MonthlyTrendDto>();
        var now = DateTime.UtcNow;

        var twelveMonthsAgo = new DateTime(now.Year, now.Month, 1).AddMonths(-11);

        var reportedQuery = _context.Issues
            .AsNoTracking()
            .Where(i => i.CreatedAt >= twelveMonthsAgo);

        var resolvedQuery = _context.Issues
            .AsNoTracking()
            .Where(i => i.ResolvedAt.HasValue && i.ResolvedAt.Value >= twelveMonthsAgo);

        if (departmentId.HasValue)
        {
            reportedQuery = reportedQuery.Where(i => i.DepartmentId == departmentId.Value);
            resolvedQuery = resolvedQuery.Where(i => i.DepartmentId == departmentId.Value);
        }

        var reportedData = await reportedQuery
            .GroupBy(i => new { i.CreatedAt.Year, i.CreatedAt.Month })
            .Select(g => new
            {
                g.Key.Year,
                g.Key.Month,
                Count = g.Count()
            })
            .ToListAsync();

        var resolvedData = await resolvedQuery
            .GroupBy(i => new { i.ResolvedAt!.Value.Year, i.ResolvedAt.Value.Month })
            .Select(g => new
            {
                g.Key.Year,
                g.Key.Month,
                Count = g.Count()
            })
            .ToListAsync();

        for (int i = 11; i >= 0; i--)
        {
            var date = new DateTime(now.Year, now.Month, 1).AddMonths(-i);
            var monthName = date.ToString("MMM", CultureInfo.InvariantCulture);

            var reportedCount = reportedData
                .FirstOrDefault(d => d.Year == date.Year && d.Month == date.Month)?.Count ?? 0;

            var resolvedCount = resolvedData
                .FirstOrDefault(d => d.Year == date.Year && d.Month == date.Month)?.Count ?? 0;

            result.Add(new MonthlyTrendDto
            {
                Month = monthName,
                Year = date.Year,
                Reported = reportedCount,
                Resolved = resolvedCount
            });
        }

        return result;
    }

    private static IssueDto MapToIssueDto(Issue issue, string? currentUserId = null)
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
