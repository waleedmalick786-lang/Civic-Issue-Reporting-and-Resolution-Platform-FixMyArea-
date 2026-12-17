using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Issue;

namespace FixMyArea.Api.Services;

public class VoteService : IVoteService
{
    private readonly ApplicationDbContext _context;

    public VoteService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<int> ToggleVoteAsync(Guid issueId, string citizenUserId)
    {
        var existingVote = await _context.IssueVotes
            .FirstOrDefaultAsync(v => v.IssueId == issueId && v.CitizenId == citizenUserId);

        if (existingVote == null)
        {
            return await AddVoteAsync(issueId, citizenUserId);
        }
        else
        {
            return await RemoveVoteAsync(issueId, citizenUserId);
        }
    }

    public async Task<int> AddVoteAsync(Guid issueId, string citizenUserId)
    {
        var issueExists = await _context.Issues.AnyAsync(i => i.Id == issueId);
        if (!issueExists)
        {
            throw new KeyNotFoundException($"Issue with ID '{issueId}' not found.");
        }

        var existingVote = await _context.IssueVotes
            .FirstOrDefaultAsync(v => v.IssueId == issueId && v.CitizenId == citizenUserId);

        if (existingVote == null)
        {
            _context.IssueVotes.Add(new IssueVote
            {
                IssueId = issueId,
                CitizenId = citizenUserId,
                VotedAt = DateTime.UtcNow
            });

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Handle concurrent duplicate vote safely
            }
        }

        return await _context.IssueVotes.CountAsync(v => v.IssueId == issueId);
    }

    public async Task<int> RemoveVoteAsync(Guid issueId, string citizenUserId)
    {
        var existingVote = await _context.IssueVotes
            .FirstOrDefaultAsync(v => v.IssueId == issueId && v.CitizenId == citizenUserId);

        if (existingVote != null)
        {
            _context.IssueVotes.Remove(existingVote);
            await _context.SaveChangesAsync();
        }

        return await _context.IssueVotes.CountAsync(v => v.IssueId == issueId);
    }

    public async Task<(int TotalVotes, bool HasUpvoted)> GetVoteSummaryAsync(Guid issueId, string? citizenUserId)
    {
        var totalVotes = await _context.IssueVotes.CountAsync(v => v.IssueId == issueId);
        var hasUpvoted = !string.IsNullOrEmpty(citizenUserId) &&
            await _context.IssueVotes.AnyAsync(v => v.IssueId == issueId && v.CitizenId == citizenUserId);

        return (totalVotes, hasUpvoted);
    }
}
