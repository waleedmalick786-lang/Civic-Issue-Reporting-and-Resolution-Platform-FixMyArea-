namespace FixMyArea.Api.Interfaces;

public interface IVoteService
{
    Task<int> ToggleVoteAsync(Guid issueId, string citizenUserId);
    Task<int> AddVoteAsync(Guid issueId, string citizenUserId);
    Task<int> RemoveVoteAsync(Guid issueId, string citizenUserId);
    Task<(int TotalVotes, bool HasUpvoted)> GetVoteSummaryAsync(Guid issueId, string? citizenUserId);
}
