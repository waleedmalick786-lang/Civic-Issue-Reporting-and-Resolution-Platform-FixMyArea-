using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Department;

public class Department
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? HeadName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<ApplicationUser> StaffMembers { get; set; } = new List<ApplicationUser>();
    public ICollection<Issue.Issue> DepartmentIssues { get; set; } = new List<Issue.Issue>();
}
