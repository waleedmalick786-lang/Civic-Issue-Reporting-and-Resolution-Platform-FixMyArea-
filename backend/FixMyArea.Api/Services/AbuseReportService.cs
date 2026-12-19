using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.AbuseReports;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Assignment;
using FixMyArea.Api.Models.Issue;

namespace FixMyArea.Api.Services;

public class AbuseReportService : IAbuseReportService
{
    private readonly ApplicationDbContext _context;

    public AbuseReportService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<AbuseReportDto>> GetAllReportsAsync()
    {
        var reports = await _context.AbuseReports
            .AsNoTracking()
            .Include(r => r.Issue)
            .Include(r => r.ReportedByUser)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return reports.Select(MapToDto);
    }

    public async Task<AbuseReportDto> CreateReportAsync(Guid issueId, string reporterUserId, CreateAbuseReportDto dto)
    {
        var issue = await _context.Issues.FindAsync(issueId);
        if (issue == null)
        {
            throw new KeyNotFoundException($"Issue with ID '{issueId}' not found.");
        }

        var reporter = await _context.Users.FindAsync(reporterUserId);
        if (reporter == null || !reporter.IsActive)
        {
            throw new UnauthorizedAccessException("Authenticated user account not found or inactive.");
        }

        var duplicatePending = await _context.AbuseReports
            .AnyAsync(r => r.IssueId == issueId && r.ReportedByUserId == reporterUserId && r.Status == AbuseReportStatus.Pending);

        if (duplicatePending)
        {
            throw new InvalidOperationException("You already have a pending abuse report for this complaint.");
        }

        var report = new AbuseReport
        {
            Id = Guid.NewGuid(),
            IssueId = issueId,
            ReportedByUserId = reporterUserId,
            Reason = dto.Reason.Trim(),
            Status = AbuseReportStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        _context.AbuseReports.Add(report);
        await _context.SaveChangesAsync();

        report.Issue = issue;
        report.ReportedByUser = reporter;
        return MapToDto(report);
    }

    public async Task<AbuseReportDto> RemoveReportedIssueAsync(Guid reportId, string adminUserId)
    {
        var report = await _context.AbuseReports
            .Include(r => r.Issue)
            .Include(r => r.ReportedByUser)
            .FirstOrDefaultAsync(r => r.Id == reportId);

        if (report == null)
        {
            throw new KeyNotFoundException($"Abuse report with ID '{reportId}' not found.");
        }

        if (report.Status == AbuseReportStatus.ActionTaken || report.Status == AbuseReportStatus.Dismissed)
        {
            throw new InvalidOperationException($"Abuse report has already been processed with status '{report.Status}'.");
        }

        var admin = await _context.Users.FindAsync(adminUserId);
        var issue = report.Issue;

        if (issue.Status != IssueStatus.Rejected)
        {
            issue.Status = IssueStatus.Rejected;
            issue.RejectionReason = $"Removed due to abuse report: {report.Reason}";
            issue.UpdatedAt = DateTime.UtcNow;

            _context.IssueStatusHistories.Add(new IssueStatusHistory
            {
                Id = Guid.NewGuid(),
                IssueId = issue.Id,
                Title = "Removed Due to Abuse Report",
                Description = $"Complaint marked Rejected by SuperAdmin moderation. Reason: {report.Reason}",
                Status = IssueStatus.Rejected,
                ActorId = adminUserId,
                ActorName = admin?.FullName ?? "SuperAdmin",
                ActorRole = "SuperAdmin",
                Timestamp = DateTime.UtcNow
            });
        }

        report.Status = AbuseReportStatus.ActionTaken;
        await _context.SaveChangesAsync();

        return MapToDto(report);
    }

    public async Task<AbuseReportDto> DismissReportAsync(Guid reportId, string adminUserId)
    {
        var report = await _context.AbuseReports
            .Include(r => r.Issue)
            .Include(r => r.ReportedByUser)
            .FirstOrDefaultAsync(r => r.Id == reportId);

        if (report == null)
        {
            throw new KeyNotFoundException($"Abuse report with ID '{reportId}' not found.");
        }

        if (report.Status == AbuseReportStatus.ActionTaken || report.Status == AbuseReportStatus.Dismissed)
        {
            throw new InvalidOperationException($"Abuse report has already been processed with status '{report.Status}'.");
        }

        report.Status = AbuseReportStatus.Dismissed;
        await _context.SaveChangesAsync();

        return MapToDto(report);
    }

    private static AbuseReportDto MapToDto(AbuseReport r)
    {
        return new AbuseReportDto
        {
            Id = r.Id,
            IssueId = r.IssueId,
            IssueTrackingNumber = r.Issue?.TrackingNumber ?? string.Empty,
            IssueTitle = r.Issue?.Title ?? string.Empty,
            IssueStatus = r.Issue?.Status ?? IssueStatus.Pending,
            ReportedByUserId = r.ReportedByUserId,
            ReportedBy = r.ReportedByUser?.FullName ?? "Citizen",
            Reason = r.Reason,
            Status = r.Status,
            CreatedAt = r.CreatedAt
        };
    }
}
