using FixMyArea.Api.DTOs.Feedback;

namespace FixMyArea.Api.Interfaces;

public interface IFeedbackService
{
    Task<FeedbackDto> SubmitFeedbackAsync(Guid issueId, string citizenUserId, SubmitFeedbackDto dto);
    Task<FeedbackDto?> GetIssueFeedbackAsync(Guid issueId);
    Task<IEnumerable<FeedbackDto>> GetAllFeedbackAsync();
}
