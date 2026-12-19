using FixMyArea.Api.DTOs.AbuseReports;

namespace FixMyArea.Api.Interfaces;

public interface IAbuseReportService
{
    Task<IEnumerable<AbuseReportDto>> GetAllReportsAsync();
    Task<AbuseReportDto> CreateReportAsync(Guid issueId, string reporterUserId, CreateAbuseReportDto dto);
    Task<AbuseReportDto> RemoveReportedIssueAsync(Guid reportId, string adminUserId);
    Task<AbuseReportDto> DismissReportAsync(Guid reportId, string adminUserId);
}
