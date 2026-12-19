using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Users;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Services;

public class UserService : IUserService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ApplicationDbContext _context;
    private readonly IMemoryCache _cache;

    public UserService(UserManager<ApplicationUser> userManager, ApplicationDbContext context, IMemoryCache cache)
    {
        _userManager = userManager;
        _context = context;
        _cache = cache;
    }

    public async Task<IEnumerable<UserDetailDto>> GetUsersAsync(string? role = null, int? departmentId = null, bool includeInactive = false)
    {
        var query = _userManager.Users
            .Include(u => u.Department)
            .AsQueryable();

        if (!includeInactive)
        {
            query = query.Where(u => u.IsActive);
        }

        if (departmentId.HasValue)
        {
            query = query.Where(u => u.DepartmentId == departmentId.Value);
        }

        var users = await query.ToListAsync();
        var userIds = users.Select(u => u.Id).ToList();

        // Compute real active and completed task counts in a single grouped query
        var taskCounts = await _context.Issues
            .AsNoTracking()
            .Where(i => i.AssignedWorkerId != null && userIds.Contains(i.AssignedWorkerId))
            .GroupBy(i => i.AssignedWorkerId!)
            .Select(g => new
            {
                WorkerId = g.Key,
                ActiveCount = g.Count(i => i.Status == IssueStatus.Assigned || i.Status == IssueStatus.InProgress),
                CompletedCount = g.Count(i => i.Status == IssueStatus.Resolved || i.Status == IssueStatus.Closed)
            })
            .ToDictionaryAsync(x => x.WorkerId);

        var dtos = new List<UserDetailDto>();

        foreach (var user in users)
        {
            var userRoles = await _userManager.GetRolesAsync(user);
            var primaryRole = userRoles.FirstOrDefault() ?? "Citizen";

            if (string.IsNullOrEmpty(role) || primaryRole.Equals(role, StringComparison.OrdinalIgnoreCase))
            {
                taskCounts.TryGetValue(user.Id, out var counts);
                dtos.Add(MapToDetailDto(user, primaryRole, null, counts?.ActiveCount ?? 0, counts?.CompletedCount ?? 0));
            }
        }

        return dtos;
    }

    public async Task<UserDetailDto?> GetUserByIdAsync(string userId)
    {
        var user = await _userManager.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) return null;

        var userRoles = await _userManager.GetRolesAsync(user);
        var primaryRole = userRoles.FirstOrDefault() ?? "Citizen";

        return MapToDetailDto(user, primaryRole);
    }

    public async Task<UserDetailDto> AppointOfficerAsync(AppointOfficerDto dto)
    {
        var department = await _context.Departments.FindAsync(dto.DepartmentId);
        if (department == null || !department.IsActive)
        {
            throw new InvalidOperationException("Specified department does not exist or is inactive.");
        }

        var existingUser = await _userManager.FindByEmailAsync(dto.Email);
        if (existingUser != null)
        {
            throw new InvalidOperationException("User with this email already exists.");
        }

        var officer = new ApplicationUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = dto.FullName,
            PhoneNumber = dto.Phone,
            DepartmentId = dto.DepartmentId,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var result = await _userManager.CreateAsync(officer, dto.Password);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Officer creation failed: {errors}");
        }

        await _userManager.AddToRoleAsync(officer, "DepartmentOfficer");

        return MapToDetailDto(officer, "DepartmentOfficer", department.Name);
    }

    public async Task<UserDetailDto> AppointWorkerAsync(AppointWorkerDto dto)
    {
        var department = await _context.Departments.FindAsync(dto.DepartmentId);
        if (department == null || !department.IsActive)
        {
            throw new InvalidOperationException("Specified department does not exist or is inactive.");
        }

        var existingUser = await _userManager.FindByEmailAsync(dto.Email);
        if (existingUser != null)
        {
            throw new InvalidOperationException("User with this email already exists.");
        }

        var worker = new ApplicationUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = dto.FullName,
            PhoneNumber = dto.Phone,
            DepartmentId = dto.DepartmentId,
            WorkerStatus = WorkerStatus.Available,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var result = await _userManager.CreateAsync(worker, dto.Password);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Field worker creation failed: {errors}");
        }

        await _userManager.AddToRoleAsync(worker, "FieldWorker");

        return MapToDetailDto(worker, "FieldWorker", department.Name);
    }

    public async Task<UserDetailDto> UpdateProfileAsync(string userId, UpdateUserDto dto)
    {
        var user = await _userManager.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null || !user.IsActive)
        {
            throw new KeyNotFoundException("User not found or account is inactive.");
        }

        user.FullName = dto.FullName;
        user.PhoneNumber = dto.Phone;
        if (!string.IsNullOrEmpty(dto.AvatarUrl))
        {
            user.AvatarUrl = dto.AvatarUrl;
        }

        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to update profile: {errors}");
        }

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "Citizen";

        return MapToDetailDto(user, primaryRole);
    }

    public async Task<bool> ToggleUserStatusAsync(string userId, bool isActive)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
        {
            throw new KeyNotFoundException("User not found.");
        }

        // Prevent deactivating SuperAdmin account
        if (await _userManager.IsInRoleAsync(user, "SuperAdmin"))
        {
            throw new InvalidOperationException("SuperAdmin accounts cannot be deactivated.");
        }

        user.IsActive = isActive;
        await _userManager.UpdateAsync(user);
        _cache.Set($"user_active_{userId}", isActive, TimeSpan.FromMinutes(2));
        return true;
    }

    private static UserDetailDto MapToDetailDto(
        ApplicationUser user,
        string role,
        string? departmentName = null,
        int activeTasksCount = 0,
        int completedTasksCount = 0)
    {
        return new UserDetailDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email ?? string.Empty,
            Phone = user.PhoneNumber,
            Role = role,
            AvatarUrl = user.AvatarUrl,
            DepartmentId = user.DepartmentId,
            DepartmentName = departmentName ?? user.Department?.Name,
            WorkerStatus = user.WorkerStatus,
            ActiveTasksCount = activeTasksCount,
            CompletedTasksCount = completedTasksCount,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt
        };
    }
}
