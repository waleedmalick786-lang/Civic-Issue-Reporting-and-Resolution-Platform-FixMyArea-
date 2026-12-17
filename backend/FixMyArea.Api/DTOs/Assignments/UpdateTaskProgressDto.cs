using System.ComponentModel.DataAnnotations;
using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.Assignments;

public class UpdateTaskProgressDto
{
    [Required(ErrorMessage = "Task status is required.")]
    public IssueStatus Status { get; set; }

    [Required(ErrorMessage = "Field operation notes are required.")]
    [StringLength(1000, MinimumLength = 5, ErrorMessage = "Notes must be between 5 and 1000 characters.")]
    public string Notes { get; set; } = string.Empty;
}
