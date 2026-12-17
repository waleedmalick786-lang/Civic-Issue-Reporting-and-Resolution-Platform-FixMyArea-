using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.Assignments;
using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api")]
public class WorkerWorkflowController : ControllerBase
{
    private readonly IWorkerWorkflowService _workerService;

    public WorkerWorkflowController(IWorkerWorkflowService workerService)
    {
        _workerService = workerService;
    }

    /// <summary>
    /// GET /api/worker/my-tasks
    /// Retrieve assigned tasks for the authenticated field worker.
    /// </summary>
    [HttpGet("worker/my-tasks")]
    [Authorize(Roles = "FieldWorker,SuperAdmin")]
    [ProducesResponseType(typeof(IEnumerable<IssueDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetMyTasks()
    {
        var workerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(workerUserId))
        {
            return Unauthorized();
        }

        var tasks = await _workerService.GetAssignedWorkerTasksAsync(workerUserId);
        return Ok(tasks);
    }

    /// <summary>
    /// POST /api/issues/{id}/progress
    /// Update work status and crew progress notes on assigned task.
    /// </summary>
    [HttpPost("issues/{id:guid}/progress")]
    [Authorize(Roles = "FieldWorker,SuperAdmin")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateProgress(Guid id, [FromBody] UpdateTaskProgressDto dto)
    {
        var workerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(workerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var updated = await _workerService.UpdateTaskProgressAsync(id, workerUserId, isSuperAdmin, dto);
            return Ok(updated);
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
    /// POST /api/issues/{id}/evidence (JSON Payload)
    /// Submit evidence photo proof (Base64) and completion notes to resolve task.
    /// </summary>
    [HttpPost("issues/{id:guid}/evidence")]
    [Authorize(Roles = "FieldWorker,SuperAdmin")]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SubmitEvidenceJson(Guid id, [FromBody] SubmitTaskEvidenceDto dto)
    {
        var workerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(workerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var resolved = await _workerService.SubmitTaskEvidenceAsync(id, workerUserId, isSuperAdmin, dto);
            return Ok(resolved);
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
    }

    /// <summary>
    /// POST /api/issues/{id}/evidence/upload (Multipart Form Data)
    /// Submit evidence photo proof (IFormFile) and completion notes to resolve task.
    /// </summary>
    [HttpPost("issues/{id:guid}/evidence/upload")]
    [Authorize(Roles = "FieldWorker,SuperAdmin")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SubmitEvidenceForm(Guid id, [FromForm] SubmitTaskEvidenceDto dto)
    {
        var workerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(workerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var resolved = await _workerService.SubmitTaskEvidenceAsync(id, workerUserId, isSuperAdmin, dto);
            return Ok(resolved);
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
    }

    /// <summary>
    /// GET /api/worker/history
    /// Retrieve completed/resolved task history archive for field worker.
    /// </summary>
    [HttpGet("worker/history")]
    [Authorize(Roles = "FieldWorker,SuperAdmin")]
    [ProducesResponseType(typeof(IEnumerable<IssueDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetWorkerHistory()
    {
        var workerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(workerUserId))
        {
            return Unauthorized();
        }

        var history = await _workerService.GetWorkerCompletionHistoryAsync(workerUserId);
        return Ok(history);
    }
}
