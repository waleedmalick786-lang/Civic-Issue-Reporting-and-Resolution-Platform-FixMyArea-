using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Assignments;

public class RejectIssueDto
{
    [Required(ErrorMessage = "Rejection reason is mandatory when rejecting a complaint.")]
    [StringLength(1000, MinimumLength = 5, ErrorMessage = "Rejection reason must be between 5 and 1000 characters.")]
    public string RejectionReason { get; set; } = string.Empty;
}
