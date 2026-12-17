using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Assignments;

public class SubmitTaskEvidenceDto
{
    public IFormFile? BeforeImageFile { get; set; }
    public string? BeforeBase64 { get; set; }

    public IFormFile? AfterImageFile { get; set; }
    public string? AfterBase64 { get; set; }

    [Required(ErrorMessage = "Completion notes are required when submitting evidence.")]
    [StringLength(1000, MinimumLength = 5, ErrorMessage = "Notes must be between 5 and 1000 characters.")]
    public string Notes { get; set; } = string.Empty;
}
