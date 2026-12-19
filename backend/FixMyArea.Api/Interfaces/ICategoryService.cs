using FixMyArea.Api.DTOs.Categories;

namespace FixMyArea.Api.Interfaces;

public interface ICategoryService
{
    Task<IEnumerable<CategoryDto>> GetCategoriesAsync(bool includeInactive = false);
    Task<CategoryDto?> GetCategoryByIdAsync(int id);
    Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto);
    Task<CategoryDto> UpdateCategoryAsync(int id, UpdateCategoryDto dto);
    Task<CategoryDto> ToggleCategoryStatusAsync(int id, bool isActive);
    Task DeleteCategoryAsync(int id);
}
