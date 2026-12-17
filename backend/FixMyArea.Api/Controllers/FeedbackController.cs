using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.Feedback;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api")]
public class FeedbackController : ControllerBase
{
    private readonly IFeedbackService _feedbackService;

    public FeedbackController(IFeedbackService feedbackService)
    {
        _feedbackService = feedbackService;
    }

    /// <summary>
    /// POST /api/issues/{issueId}/feedback (Citizen Only)
    /// Submit resolution rating and feedback for citizen's own resolved complaint.
    /// </summary>
    [HttpPost("issues/{issueId:guid}/feedback")]
    [Authorize(Roles = "Citizen")]
    [ProducesResponseType(typeof(FeedbackDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SubmitFeedback(Guid issueId, [FromBody] SubmitFeedbackDto dto)
    {
        var citizenUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(citizenUserId))
        {
            return Unauthorized();
        }

        try
        {
            var created = await _feedbackService.SubmitFeedbackAsync(issueId, citizenUserId, dto);
            return CreatedAtAction(nameof(GetFeedbackForIssue), new { issueId }, created);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// GET /api/issues/{issueId}/feedback
    /// Get feedback record for an issue.
    /// </summary>
    [HttpGet("issues/{issueId:guid}/feedback")]
    [ProducesResponseType(typeof(FeedbackDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetFeedbackForIssue(Guid issueId)
    {
        var feedback = await _feedbackService.GetIssueFeedbackAsync(issueId);
        if (feedback == null)
        {
            return NotFound(new { message = "No feedback submitted for this issue." });
        }
        return Ok(feedback);
    }

    /// <summary>
    /// GET /api/feedback (SuperAdmin Only)
    /// Administrative feedback listing for SuperAdmin dashboard.
    /// </summary>
    [HttpGet("feedback")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(IEnumerable<FeedbackDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetAllFeedback()
    {
        var feedbacks = await _feedbackService.GetAllFeedbackAsync();
        return Ok(feedbacks);
    }
}
