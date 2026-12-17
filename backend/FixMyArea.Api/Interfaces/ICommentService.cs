using FixMyArea.Api.DTOs.Comments;

namespace FixMyArea.Api.Interfaces;

public interface ICommentService
{
    Task<IEnumerable<CommentDto>> GetIssueCommentsAsync(Guid issueId);
    Task<CommentDto> AddCommentAsync(Guid issueId, string userId, CreateCommentDto dto);
}
