using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Issues;

public class CreateIssueDto
{
    [Required(ErrorMessage = "Issue Title is required.")]
    [StringLength(200, MinimumLength = 5, ErrorMessage = "Title must be between 5 and 200 characters.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Detailed description is required.")]
    [StringLength(2000, MinimumLength = 10, ErrorMessage = "Description must be between 10 and 2000 characters.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Category ID is required.")]
    public int CategoryId { get; set; }

    [Required(ErrorMessage = "Latitude coordinate is required.")]
    [Range(-90.0, 90.0, ErrorMessage = "Latitude must be between -90 and 90.")]
    public double Latitude { get; set; }

    [Required(ErrorMessage = "Longitude coordinate is required.")]
    [Range(-180.0, 180.0, ErrorMessage = "Longitude must be between -180 and 180.")]
    public double Longitude { get; set; }

    [Required(ErrorMessage = "Address location is required.")]
    [StringLength(300, ErrorMessage = "Address cannot exceed 300 characters.")]
    public string Address { get; set; } = string.Empty;

    [StringLength(200, ErrorMessage = "Landmark cannot exceed 200 characters.")]
    public string? Landmark { get; set; }

    // Supports file uploads via multipart/form-data or base64 image strings
    public List<IFormFile>? ImageFiles { get; set; }
    public List<string>? Base64Images { get; set; }
}
