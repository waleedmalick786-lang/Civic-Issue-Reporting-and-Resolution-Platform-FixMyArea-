using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Departments;

public class UpdateDepartmentDto
{
    [Required(ErrorMessage = "Department Name is required.")]
    [StringLength(100, MinimumLength = 3, ErrorMessage = "Department Name must be between 3 and 100 characters.")]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }
    public string? HeadName { get; set; }

    [EmailAddress(ErrorMessage = "Invalid email address.")]
    public string? Email { get; set; }

    [Phone(ErrorMessage = "Invalid phone number.")]
    public string? Phone { get; set; }
}
