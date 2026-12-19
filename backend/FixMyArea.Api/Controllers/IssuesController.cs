using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.Issues;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class IssuesController : ControllerBase
{
    private readonly IIssueService _issueService;

    public IssuesController(IIssueService issueService)
    {
        _issueService = issueService;
    }

    /// <summary>
    /// GET /api/issues
    /// Public issues listing with search and category/status filters.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<IssueDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetIssues(
        [FromQuery] string? category,
        [FromQuery] IssueStatus? status,
        [FromQuery] IssuePriority? priority,
        [FromQuery] string? search)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var issues = await _issueService.GetIssuesAsync(category, status, priority, search, currentUserId);
        return Ok(issues);
    }

    /// <summary>
    /// GET /api/issues/{id}
    /// Get single issue details by Guid ID.
    /// </summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var issue = await _issueService.GetIssueByIdAsync(id, currentUserId);
        if (issue == null)
        {
            return NotFound(new { message = $"Issue with ID '{id}' not found." });
        }

        if (User.IsInRole("DepartmentOfficer") && !User.IsInRole("SuperAdmin"))
        {
            var deptClaim = User.FindFirstValue("DepartmentId");
            if (!int.TryParse(deptClaim, out var officerDeptId) || issue.DepartmentId != officerDeptId)
            {
                return Forbid();
            }
        }

        return Ok(issue);
    }

    /// <summary>
    /// GET /api/issues/my-issues (Citizen Role Only)
    /// Retrieve issues submitted by the currently authenticated Citizen.
    /// </summary>
    [HttpGet("my-issues")]
    [Authorize(Roles = "Citizen")]
    [ProducesResponseType(typeof(IEnumerable<IssueDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetMyIssues()
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(currentUserId))
        {
            return Unauthorized(new { message = "Invalid citizen authentication." });
        }

        var issues = await _issueService.GetCitizenIssuesAsync(currentUserId);
        return Ok(issues);
    }

    /// <summary>
    /// POST /api/issues (Citizen Role Only - JSON Payload)
    /// Submit a new civic issue using JSON (with optional Base64 images).
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Citizen")]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> CreateIssueJson([FromBody] CreateIssueDto dto)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(currentUserId))
        {
            return Unauthorized(new { message = "Authentication token is required to submit a complaint." });
        }

        try
        {
            var created = await _issueService.CreateIssueAsync(currentUserId, dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// POST /api/issues/upload (Citizen Role Only - Multipart Form Data)
    /// Submit a new civic issue with direct multipart/form-data file uploads.
    /// </summary>
    [HttpPost("upload")]
    [Authorize(Roles = "Citizen")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> CreateIssueForm([FromForm] CreateIssueDto dto)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(currentUserId))
        {
            return Unauthorized(new { message = "Authentication token is required to submit a complaint." });
        }

        try
        {
            var created = await _issueService.CreateIssueAsync(currentUserId, dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// PUT /api/issues/{id}
    /// Update complaint description or details.
    /// </summary>
    [HttpPut("{id:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(IssueDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateIssue(Guid id, [FromBody] UpdateIssueDto dto)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        if (string.IsNullOrEmpty(currentUserId))
        {
            return Unauthorized();
        }

        try
        {
            var updated = await _issueService.UpdateIssueAsync(id, currentUserId, isSuperAdmin, dto);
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
}
