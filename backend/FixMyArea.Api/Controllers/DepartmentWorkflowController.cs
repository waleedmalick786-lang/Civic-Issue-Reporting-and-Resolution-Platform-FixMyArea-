using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.Assignments;
using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api")]
public class DepartmentWorkflowController : ControllerBase
{
    private readonly IDepartmentWorkflowService _workflowService;

    public DepartmentWorkflowController(IDepartmentWorkflowService workflowService)
    {
        _workflowService = workflowService;
    }

    /// <summary>
    /// GET /api/department/incoming-issues
    /// Retrieve complaints assigned or pending for officer's department.
    /// </summary>
    [HttpGet("department/incoming-issues")]
    [Authorize(Roles = "DepartmentOfficer,SuperAdmin")]
    [ProducesResponseType(typeof(IEnumerable<IssueDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetIncomingIssues()
    {
        var officerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(officerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var issues = await _workflowService.GetIncomingDepartmentIssuesAsync(officerUserId, isSuperAdmin);
            return Ok(issues);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message, inner = ex.InnerException?.Message });
        }
    }

    /// <summary>
    /// POST /api/issues/{id}/approve
    /// Approve a complaint for department worker dispatch.
    /// </summary>
    [HttpPost("issues/{id:guid}/approve")]
    [Authorize(Roles = "DepartmentOfficer,SuperAdmin")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ApproveIssue(Guid id, [FromBody] ApproveIssueDto dto)
    {
        var officerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(officerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var approved = await _workflowService.ApproveIssueAsync(id, officerUserId, isSuperAdmin, dto);
            return Ok(approved);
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
        catch (Exception ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message, inner = ex.InnerException?.Message });
        }
    }

    /// <summary>
    /// POST /api/issues/{id}/reject
    /// Reject a complaint with a mandatory rejection reason.
    /// </summary>
    [HttpPost("issues/{id:guid}/reject")]
    [Authorize(Roles = "DepartmentOfficer,SuperAdmin")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RejectIssue(Guid id, [FromBody] RejectIssueDto dto)
    {
        var officerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(officerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var rejected = await _workflowService.RejectIssueAsync(id, officerUserId, isSuperAdmin, dto);
            return Ok(rejected);
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message, inner = ex.InnerException?.Message });
        }
    }

    /// <summary>
    /// POST /api/issues/{id}/assign
    /// Assign an approved complaint to an active field worker in the same department.
    /// </summary>
    [HttpPost("issues/{id:guid}/assign")]
    [Authorize(Roles = "DepartmentOfficer,SuperAdmin")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AssignWorker(Guid id, [FromBody] AssignWorkerTaskDto dto)
    {
        var officerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(officerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var assigned = await _workflowService.AssignWorkerTaskAsync(id, officerUserId, isSuperAdmin, dto);
            return Ok(assigned);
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
        catch (Exception ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message, inner = ex.InnerException?.Message });
        }
    }
}
