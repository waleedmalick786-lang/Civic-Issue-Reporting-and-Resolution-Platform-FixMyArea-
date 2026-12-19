using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.Users;

public class UserDetailDto
{
    public string Id { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string Role { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public int? DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public WorkerStatus? WorkerStatus { get; set; }
    public int ActiveTasksCount { get; set; }
    public int CompletedTasksCount { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}
