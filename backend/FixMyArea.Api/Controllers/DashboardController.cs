using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixMyArea.Api.DTOs.Dashboard;
using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    /// <summary>
    /// GET /api/dashboard/citizen (Citizen Only)
    /// Returns personalized dashboard metrics for the authenticated citizen.
    /// </summary>
    [HttpGet("citizen")]
    [Authorize(Roles = "Citizen")]
    [ProducesResponseType(typeof(CitizenDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetCitizenDashboard()
    {
        var citizenUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(citizenUserId))
        {
            return Unauthorized();
        }

        var dto = await _dashboardService.GetCitizenDashboardAsync(citizenUserId);
        return Ok(dto);
    }

    /// <summary>
    /// GET /api/dashboard/officer (DepartmentOfficer Only)
    /// Returns department overview metrics for the officer's department.
    /// </summary>
    [HttpGet("officer")]
    [Authorize(Roles = "DepartmentOfficer")]
    [ProducesResponseType(typeof(OfficerDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetOfficerDashboard()
    {
        var officerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(officerUserId))
        {
            return Unauthorized();
        }

        try
        {
            var dto = await _dashboardService.GetOfficerDashboardAsync(officerUserId);
            return Ok(dto);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    /// <summary>
    /// GET /api/dashboard/worker (FieldWorker Only)
    /// Returns task metrics for the authenticated field worker.
    /// </summary>
    [HttpGet("worker")]
    [Authorize(Roles = "FieldWorker")]
    [ProducesResponseType(typeof(WorkerDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetWorkerDashboard()
    {
        var workerUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(workerUserId))
        {
            return Unauthorized();
        }

        var dto = await _dashboardService.GetWorkerDashboardAsync(workerUserId);
        return Ok(dto);
    }

    /// <summary>
    /// GET /api/dashboard/admin (SuperAdmin Only)
    /// Returns system-wide executive dashboard metrics, category breakdowns, and 12-month Recharts trends.
    /// </summary>
    [HttpGet("admin")]
    [Authorize(Roles = "SuperAdmin")]
    [ProducesResponseType(typeof(AdminDashboardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetAdminDashboard()
    {
        var dto = await _dashboardService.GetAdminDashboardAsync();
        return Ok(dto);
    }
}
