using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Comments;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Comment;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Services;

public class CommentService : ICommentService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public CommentService(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<IEnumerable<CommentDto>> GetIssueCommentsAsync(Guid issueId)
    {
        var issueExists = await _context.Issues.AnyAsync(i => i.Id == issueId);
        if (!issueExists)
        {
            throw new KeyNotFoundException($"Issue with ID '{issueId}' not found.");
        }

        var comments = await _context.IssueComments
            .Where(c => c.IssueId == issueId)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();

        return comments.Select(MapToDto);
    }

    public async Task<CommentDto> AddCommentAsync(Guid issueId, string userId, CreateCommentDto dto)
    {
        var issue = await _context.Issues.FindAsync(issueId);
        if (issue == null)
        {
            throw new KeyNotFoundException($"Issue with ID '{issueId}' not found.");
        }

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null || !user.IsActive)
        {
            throw new UnauthorizedAccessException("User not found or account is inactive.");
        }

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "Citizen";

        var comment = new IssueComment
        {
            Id = Guid.NewGuid(),
            IssueId = issueId,
            AuthorId = userId,
            AuthorName = user.FullName,
            AuthorRole = primaryRole,
            CommentText = dto.CommentText,
            CreatedAt = DateTime.UtcNow
        };

        _context.IssueComments.Add(comment);
        await _context.SaveChangesAsync();

        return MapToDto(comment);
    }

    private static CommentDto MapToDto(IssueComment c)
    {
        return new CommentDto
        {
            Id = c.Id,
            IssueId = c.IssueId,
            AuthorId = c.AuthorId,
            AuthorName = c.AuthorName,
            AuthorRole = c.AuthorRole,
            CommentText = c.CommentText,
            CreatedAt = c.CreatedAt
        };
    }
}
