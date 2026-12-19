using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.Users;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    /// <summary>
    /// GET /api/users (SuperAdmin, or DepartmentOfficer scoped to own department's active FieldWorkers)
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "SuperAdmin,DepartmentOfficer")]
    [ProducesResponseType(typeof(IEnumerable<UserDetailDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetUsers(
        [FromQuery] string? role,
        [FromQuery] int? departmentId,
        [FromQuery] bool includeInactive = false)
    {
        if (!User.IsInRole("SuperAdmin"))
        {
            var deptClaim = User.FindFirstValue("DepartmentId");
            if (!int.TryParse(deptClaim, out var officerDeptId))
            {
                return Forbid();
            }

            if (!string.IsNullOrEmpty(role) && !role.Equals("FieldWorker", StringComparison.OrdinalIgnoreCase))
            {
                return Forbid();
            }

            role = "FieldWorker";
            departmentId = officerDeptId;
            includeInactive = false;
        }

        var users = await _userService.GetUsersAsync(role, departmentId, includeInactive);
        return Ok(users);
    }

    /// <summary>
    /// GET /api/users/{id}
    /// Normal users can only access their own profile; SuperAdmin can access any user's profile.
    /// </summary>
    [HttpGet("{id}")]
    [Authorize]
    [ProducesResponseType(typeof(UserDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(string id)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        // Security Check 4: Restrict normal users to their own profile ID
        if (currentUserId != id && !isSuperAdmin)
        {
            return Forbid();
        }

        var user = await _userService.GetUserByIdAsync(id);
        if (user == null)
        {
            return NotFound(new { message = $"User with ID '{id}' not found." });
        }
        return Ok(user);
    }

    /// <summary>
    /// POST /api/users/appoint-officer (SuperAdmin Only)
    /// </summary>
    [HttpPost("appoint-officer")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(UserDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> AppointOfficer([FromBody] AppointOfficerDto dto)
    {
        try
        {
            var created = await _userService.AppointOfficerAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// POST /api/users/appoint-worker (SuperAdmin Only)
    /// </summary>
    [HttpPost("appoint-worker")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(UserDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> AppointWorker([FromBody] AppointWorkerDto dto)
    {
        try
        {
            var created = await _userService.AppointWorkerAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// PUT /api/users/{id}
    /// Normal users can only update permitted profile fields for their own account.
    /// </summary>
    [HttpPut("{id}")]
    [Authorize]
    [ProducesResponseType(typeof(UserDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateProfile(string id, [FromBody] UpdateUserDto dto)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isSuperAdmin = User.IsInRole("SuperAdmin");

        // Security Check 5: Prevent updating other user profiles unless SuperAdmin
        if (currentUserId != id && !isSuperAdmin)
        {
            return Forbid();
        }

        try
        {
            var updated = await _userService.UpdateProfileAsync(id, dto);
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
    /// PATCH /api/users/{id}/status (SuperAdmin Only)
    /// </summary>
    [HttpPatch("{id}/status")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ToggleUserStatus(string id, [FromQuery] bool isActive)
    {
        try
        {
            await _userService.ToggleUserStatusAsync(id, isActive);
            return Ok(new { message = $"User status updated to {(isActive ? "Active" : "Inactive")}." });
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
