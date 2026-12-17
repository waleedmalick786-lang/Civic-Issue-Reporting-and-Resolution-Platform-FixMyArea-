using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api/issues/{issueId:guid}")]
public class VotesController : ControllerBase
{
    private readonly IVoteService _voteService;

    public VotesController(IVoteService voteService)
    {
        _voteService = voteService;
    }

    /// <summary>
    /// POST /api/issues/{issueId}/vote (Citizen Only)
    /// Upvote a complaint (enforces 1 vote per citizen).
    /// </summary>
    [HttpPost("vote")]
    [Authorize(Roles = "Citizen")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AddVote(Guid issueId)
    {
        var citizenUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(citizenUserId))
        {
            return Unauthorized();
        }

        try
        {
            var updatedUpvotesCount = await _voteService.AddVoteAsync(issueId, citizenUserId);
            return Ok(new { upvotesCount = updatedUpvotesCount, hasUpvoted = true });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// DELETE /api/issues/{issueId}/vote (Citizen Only)
    /// Remove upvote from a complaint.
    /// </summary>
    [HttpDelete("vote")]
    [Authorize(Roles = "Citizen")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> RemoveVote(Guid issueId)
    {
        var citizenUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(citizenUserId))
        {
            return Unauthorized();
        }

        var updatedUpvotesCount = await _voteService.RemoveVoteAsync(issueId, citizenUserId);
        return Ok(new { upvotesCount = updatedUpvotesCount, hasUpvoted = false });
    }
}
