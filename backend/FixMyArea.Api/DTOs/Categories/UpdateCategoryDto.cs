using System.ComponentModel.DataAnnotations;

namespace FixMyArea.Api.DTOs.Categories;

public class UpdateCategoryDto
{
    [Required(ErrorMessage = "Category Name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Category Name must be between 2 and 100 characters.")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Category Description is required.")]
    [StringLength(300, MinimumLength = 3, ErrorMessage = "Category Description must be between 3 and 300 characters.")]
    public string Description { get; set; } = string.Empty;

    [StringLength(50)]
    public string? IconName { get; set; }

    [StringLength(20)]
    public string? Color { get; set; }

    public bool? IsActive { get; set; }
}
