using FixMyArea.Api.DTOs.Users;

namespace FixMyArea.Api.Interfaces;

public interface IUserService
{
    Task<IEnumerable<UserDetailDto>> GetUsersAsync(string? role = null, int? departmentId = null, bool includeInactive = false);
    Task<UserDetailDto?> GetUserByIdAsync(string userId);
    Task<UserDetailDto> AppointOfficerAsync(AppointOfficerDto dto);
    Task<UserDetailDto> AppointWorkerAsync(AppointWorkerDto dto);
    Task<UserDetailDto> UpdateProfileAsync(string userId, UpdateUserDto dto);
    Task<bool> ToggleUserStatusAsync(string userId, bool isActive);
}
