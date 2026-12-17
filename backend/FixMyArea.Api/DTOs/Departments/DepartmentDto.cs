namespace FixMyArea.Api.DTOs.Departments;

public class DepartmentDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? HeadName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; }
    public int ActiveOfficersCount { get; set; }
    public int ActiveWorkersCount { get; set; }
    public int ActiveIssuesCount { get; set; }
    public int ResolvedIssuesCount { get; set; }
    public DateTime CreatedAt { get; set; }
}
