using FixMyArea.Api.DTOs.Assignments;
using FixMyArea.Api.DTOs.Issues;

namespace FixMyArea.Api.Interfaces;

public interface IDepartmentWorkflowService
{
    Task<IEnumerable<IssueDto>> GetIncomingDepartmentIssuesAsync(string officerUserId, bool isSuperAdmin);
    Task<IssueDto> ApproveIssueAsync(Guid issueId, string officerUserId, bool isSuperAdmin, ApproveIssueDto dto);
    Task<IssueDto> RejectIssueAsync(Guid issueId, string officerUserId, bool isSuperAdmin, RejectIssueDto dto);
    Task<IssueDto> AssignWorkerTaskAsync(Guid issueId, string officerUserId, bool isSuperAdmin, AssignWorkerTaskDto dto);
}
