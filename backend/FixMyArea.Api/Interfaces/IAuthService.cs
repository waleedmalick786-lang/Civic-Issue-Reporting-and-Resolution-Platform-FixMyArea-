using FixMyArea.Api.DTOs.Auth;

namespace FixMyArea.Api.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterCitizenAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<UserDto> GetCurrentUserAsync(string userId);
}
