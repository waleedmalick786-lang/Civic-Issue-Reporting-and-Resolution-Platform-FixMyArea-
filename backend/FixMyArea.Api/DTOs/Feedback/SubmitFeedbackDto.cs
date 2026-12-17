using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Feedback;

public class SubmitFeedbackDto
{
    [Required(ErrorMessage = "Rating score is required.")]
    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5 stars.")]
    public int Rating { get; set; }

    [Required(ErrorMessage = "Feedback category is required.")]
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;

    [Required(ErrorMessage = "Feedback message text is required.")]
    [StringLength(1000, MinimumLength = 5, ErrorMessage = "Feedback text must be between 5 and 1000 characters.")]
    public string FeedbackText { get; set; } = string.Empty;
}
