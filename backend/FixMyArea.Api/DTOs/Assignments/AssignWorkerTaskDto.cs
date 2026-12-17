using System.ComponentModel.DataAnnotations;
using FixMyArea.Api.Enums;

namespace FixMyArea.Api.DTOs.Assignments;

public class AssignWorkerTaskDto
{
    [Required(ErrorMessage = "Field worker ID is required.")]
    public string WorkerId { get; set; } = string.Empty;

    public IssuePriority? Priority { get; set; }
    public DateTime? TargetDeadline { get; set; }
    public string? Notes { get; set; }
}
