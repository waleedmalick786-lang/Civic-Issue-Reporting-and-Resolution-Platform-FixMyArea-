using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Comments;

public class CreateCommentDto
{
    [Required(ErrorMessage = "Comment text is required.")]
    [StringLength(1000, MinimumLength = 2, ErrorMessage = "Comment text must be between 2 and 1000 characters.")]
    public string CommentText { get; set; } = string.Empty;
}
