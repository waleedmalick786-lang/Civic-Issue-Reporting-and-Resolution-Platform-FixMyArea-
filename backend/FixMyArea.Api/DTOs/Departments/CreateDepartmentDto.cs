using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Departments;

public class CreateDepartmentDto
{
    [Required(ErrorMessage = "Department Name is required.")]
    [StringLength(100, MinimumLength = 3, ErrorMessage = "Department Name must be between 3 and 100 characters.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Department Code is required.")]
    [StringLength(20, MinimumLength = 2, ErrorMessage = "Department Code must be between 2 and 20 characters.")]
    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }
    public string? HeadName { get; set; }

    [EmailAddress(ErrorMessage = "Invalid email address.")]
    public string? Email { get; set; }

    [Phone(ErrorMessage = "Invalid phone number.")]
    public string? Phone { get; set; }
}
