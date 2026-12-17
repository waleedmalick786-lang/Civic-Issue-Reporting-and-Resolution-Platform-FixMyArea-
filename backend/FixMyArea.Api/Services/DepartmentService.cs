using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Departments;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Department;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Services;

public class DepartmentService : IDepartmentService
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public DepartmentService(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync(bool includeInactive = false)
    {
        var query = _context.Departments.AsQueryable();
        if (!includeInactive)
        {
            query = query.Where(d => d.IsActive);
        }

        var departments = await query.ToListAsync();
        var dtos = new List<DepartmentDto>();

        foreach (var dept in departments)
        {
            dtos.Add(await MapToDtoAsync(dept));
        }

        return dtos;
    }

    public async Task<DepartmentDto?> GetDepartmentByIdAsync(int id)
    {
        var dept = await _context.Departments.FindAsync(id);
        if (dept == null) return null;

        return await MapToDtoAsync(dept);
    }

    public async Task<DepartmentDto> CreateDepartmentAsync(CreateDepartmentDto dto)
    {
        // Unique Code check
        var codeExists = await _context.Departments.AnyAsync(d => d.Code.ToLower() == dto.Code.ToLower());
        if (codeExists)
        {
            throw new InvalidOperationException($"Department with code '{dto.Code}' already exists.");
        }

        var dept = new Department
        {
            Name = dto.Name,
            Code = dto.Code.ToUpper(),
            Description = dto.Description,
            HeadName = dto.HeadName,
            Email = dto.Email,
            Phone = dto.Phone,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Departments.Add(dept);
        await _context.SaveChangesAsync();

        return await MapToDtoAsync(dept);
    }

    public async Task<DepartmentDto> UpdateDepartmentAsync(int id, UpdateDepartmentDto dto)
    {
        var dept = await _context.Departments.FindAsync(id);
        if (dept == null)
        {
            throw new KeyNotFoundException("Department not found.");
        }

        dept.Name = dto.Name;
        dept.Description = dto.Description;
        dept.HeadName = dto.HeadName;
        dept.Email = dto.Email;
        dept.Phone = dto.Phone;

        await _context.SaveChangesAsync();

        return await MapToDtoAsync(dept);
    }

    public async Task<bool> ToggleDepartmentStatusAsync(int id, bool isActive)
    {
        var dept = await _context.Departments.FindAsync(id);
        if (dept == null)
        {
            throw new KeyNotFoundException("Department not found.");
        }

        // Prevent deactivating department if there are pending active issues assigned
        if (!isActive)
        {
            var activeIssues = await _context.Issues.AnyAsync(i => i.DepartmentId == id && i.Status != IssueStatus.Resolved && i.Status != IssueStatus.Closed && i.Status != IssueStatus.Rejected);
            if (activeIssues)
            {
                throw new InvalidOperationException("Cannot deactivate department while it has active pending complaints.");
            }
        }

        dept.IsActive = isActive;
        await _context.SaveChangesAsync();
        return true;
    }

    private async Task<DepartmentDto> MapToDtoAsync(Department dept)
    {
        var staffList = await _context.Users
            .Where(u => u.DepartmentId == dept.Id && u.IsActive)
            .ToListAsync();

        int officerCount = 0;
        int workerCount = 0;

        foreach (var staff in staffList)
        {
            if (await _userManager.IsInRoleAsync(staff, "DepartmentOfficer")) officerCount++;
            if (await _userManager.IsInRoleAsync(staff, "FieldWorker")) workerCount++;
        }

        var activeIssuesCount = await _context.Issues.CountAsync(i => i.DepartmentId == dept.Id && i.Status != IssueStatus.Resolved && i.Status != IssueStatus.Closed && i.Status != IssueStatus.Rejected);
        var resolvedIssuesCount = await _context.Issues.CountAsync(i => i.DepartmentId == dept.Id && i.Status == IssueStatus.Resolved);

        return new DepartmentDto
        {
            Id = dept.Id,
            Name = dept.Name,
            Code = dept.Code,
            Description = dept.Description,
            HeadName = dept.HeadName,
            Email = dept.Email,
            Phone = dept.Phone,
            IsActive = dept.IsActive,
            ActiveOfficersCount = officerCount,
            ActiveWorkersCount = workerCount,
            ActiveIssuesCount = activeIssuesCount,
            ResolvedIssuesCount = resolvedIssuesCount,
            CreatedAt = dept.CreatedAt
        };
    }
}
