using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Issues;

public class UpdateIssueDto
{
    [Required(ErrorMessage = "Title is required.")]
    [StringLength(200, MinimumLength = 5)]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required.")]
    [StringLength(2000, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;

    [StringLength(200)]
    public string? Landmark { get; set; }
}
