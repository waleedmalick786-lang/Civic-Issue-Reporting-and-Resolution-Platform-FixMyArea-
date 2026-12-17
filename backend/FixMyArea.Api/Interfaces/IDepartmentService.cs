using FixMyArea.Api.DTOs.Departments;

namespace FixMyArea.Api.Interfaces;

public interface IDepartmentService
{
    Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync(bool includeInactive = false);
    Task<DepartmentDto?> GetDepartmentByIdAsync(int id);
    Task<DepartmentDto> CreateDepartmentAsync(CreateDepartmentDto dto);
    Task<DepartmentDto> UpdateDepartmentAsync(int id, UpdateDepartmentDto dto);
    Task<bool> ToggleDepartmentStatusAsync(int id, bool isActive);
}
