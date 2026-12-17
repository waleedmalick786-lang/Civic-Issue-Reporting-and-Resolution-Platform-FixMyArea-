using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Users;

public class UpdateUserDto
{
    [Required(ErrorMessage = "Full Name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Full Name must be between 2 and 100 characters.")]
    public string FullName { get; set; } = string.Empty;

    [Phone(ErrorMessage = "Invalid phone number.")]
    public string? Phone { get; set; }

    public string? AvatarUrl { get; set; }
}
