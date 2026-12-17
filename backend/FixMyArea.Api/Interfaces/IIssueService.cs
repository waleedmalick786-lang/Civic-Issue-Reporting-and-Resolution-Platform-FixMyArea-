using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Enums;

namespace FixMyArea.Api.Interfaces;

public interface IIssueService
{
    Task<IEnumerable<IssueDto>> GetIssuesAsync(
        string? category = null,
        IssueStatus? status = null,
        IssuePriority? priority = null,
        string? search = null,
        string? currentUserId = null);

    Task<IssueDto?> GetIssueByIdAsync(Guid id, string? currentUserId = null);
    Task<IEnumerable<IssueDto>> GetCitizenIssuesAsync(string citizenId);
    Task<IssueDto> CreateIssueAsync(string citizenId, CreateIssueDto dto);
    Task<IssueDto> UpdateIssueAsync(Guid id, string userId, bool isSuperAdmin, UpdateIssueDto dto);
}
