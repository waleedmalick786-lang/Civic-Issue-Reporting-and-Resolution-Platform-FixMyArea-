using FixMyArea.Api.DTOs.Assignments;
using FixMyArea.Api.DTOs.Issues;

namespace FixMyArea.Api.Interfaces;

public interface IWorkerWorkflowService
{
    Task<IEnumerable<IssueDto>> GetAssignedWorkerTasksAsync(string workerUserId);
    Task<IssueDto> UpdateTaskProgressAsync(Guid issueId, string workerUserId, bool isSuperAdmin, UpdateTaskProgressDto dto);
    Task<IssueDto> SubmitTaskEvidenceAsync(Guid issueId, string workerUserId, bool isSuperAdmin, SubmitTaskEvidenceDto dto);
    Task<IEnumerable<IssueDto>> GetWorkerCompletionHistoryAsync(string workerUserId);
}
