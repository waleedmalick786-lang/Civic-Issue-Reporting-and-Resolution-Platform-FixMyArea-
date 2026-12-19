using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.AbuseReports;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api")]
public class AbuseReportsController : ControllerBase
{
    private readonly IAbuseReportService _abuseReportService;

    public AbuseReportsController(IAbuseReportService abuseReportService)
    {
        _abuseReportService = abuseReportService;
    }

    /// <summary>
    /// GET /api/abuse-reports (SuperAdmin Only)
    /// </summary>
    [HttpGet("abuse-reports")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(IEnumerable<AbuseReportDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetAllReports()
    {
        var reports = await _abuseReportService.GetAllReportsAsync();
        return Ok(reports);
    }

    /// <summary>
    /// POST /api/issues/{issueId}/report-abuse (Authenticated Users)
    /// </summary>
    [HttpPost("issues/{issueId:guid}/report-abuse")]
    [Authorize]
    [ProducesResponseType(typeof(AbuseReportDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ReportAbuse(Guid issueId, [FromBody] CreateAbuseReportDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        try
        {
            var created = await _abuseReportService.CreateReportAsync(issueId, userId, dto);
            return CreatedAtAction(nameof(GetAllReports), new { id = created.Id }, created);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// POST /api/abuse-reports/{id}/remove-issue (SuperAdmin Only)
    /// </summary>
    [HttpPost("abuse-reports/{id:guid}/remove-issue")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(AbuseReportDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RemoveIssue(Guid id)
    {
        var adminUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(adminUserId))
        {
            return Unauthorized();
        }

        try
        {
            var updated = await _abuseReportService.RemoveReportedIssueAsync(id, adminUserId);
            return Ok(updated);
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
    /// POST /api/abuse-reports/{id}/dismiss (SuperAdmin Only)
    /// </summary>
    [HttpPost("abuse-reports/{id:guid}/dismiss")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(AbuseReportDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Dismiss(Guid id)
    {
        var adminUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(adminUserId))
        {
            return Unauthorized();
        }

        try
        {
            var updated = await _abuseReportService.DismissReportAsync(id, adminUserId);
            return Ok(updated);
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
}
