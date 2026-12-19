using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.AbuseReports;

public class CreateAbuseReportDto
{
    [Required(ErrorMessage = "Reason for reporting abuse is required.")]
    [StringLength(500, MinimumLength = 5, ErrorMessage = "Reason must be between 5 and 500 characters.")]
    public string Reason { get; set; } = string.Empty;
}
