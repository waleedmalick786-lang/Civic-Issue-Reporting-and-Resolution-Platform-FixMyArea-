using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.DTOs.Categories;
using FixMyArea.Api.Enums;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.Issue;

namespace FixMyArea.Api.Services;

public class CategoryService : ICategoryService
{
    private readonly ApplicationDbContext _context;

    public CategoryService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<CategoryDto>> GetCategoriesAsync(bool includeInactive = false)
    {
        var query = _context.IssueCategories.AsNoTracking().AsQueryable();
        if (!includeInactive)
        {
            query = query.Where(c => c.IsActive);
        }

        var categories = await query
            .OrderBy(c => c.Id)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                IconName = c.IconName,
                Color = c.Color,
                IsActive = c.IsActive,
                ActiveIssuesCount = _context.Issues.Count(i =>
                    i.CategoryId == c.Id &&
                    i.Status != IssueStatus.Resolved &&
                    i.Status != IssueStatus.Closed &&
                    i.Status != IssueStatus.Rejected)
            })
            .ToListAsync();

        return categories;
    }

    public async Task<CategoryDto?> GetCategoryByIdAsync(int id)
    {
        return await _context.IssueCategories
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                IconName = c.IconName,
                Color = c.Color,
                IsActive = c.IsActive,
                ActiveIssuesCount = _context.Issues.Count(i =>
                    i.CategoryId == c.Id &&
                    i.Status != IssueStatus.Resolved &&
                    i.Status != IssueStatus.Closed &&
                    i.Status != IssueStatus.Rejected)
            })
            .FirstOrDefaultAsync();
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto)
    {
        var trimmedName = dto.Name.Trim();
        var duplicateExists = await _context.IssueCategories
            .AnyAsync(c => c.Name.ToLower() == trimmedName.ToLower());

        if (duplicateExists)
        {
            throw new InvalidOperationException($"Category '{trimmedName}' already exists.");
        }

        var category = new IssueCategory
        {
            Name = trimmedName,
            Description = dto.Description.Trim(),
            IconName = string.IsNullOrWhiteSpace(dto.IconName) ? "Layers" : dto.IconName.Trim(),
            Color = string.IsNullOrWhiteSpace(dto.Color) ? "#0D9488" : dto.Color.Trim(),
            IsActive = true
        };

        _context.IssueCategories.Add(category);
        await _context.SaveChangesAsync();

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IconName = category.IconName,
            Color = category.Color,
            IsActive = category.IsActive,
            ActiveIssuesCount = 0
        };
    }

    public async Task<CategoryDto> UpdateCategoryAsync(int id, UpdateCategoryDto dto)
    {
        var category = await _context.IssueCategories.FindAsync(id);
        if (category == null)
        {
            throw new KeyNotFoundException($"Category with ID {id} not found.");
        }

        var trimmedName = dto.Name.Trim();
        var duplicateExists = await _context.IssueCategories
            .AnyAsync(c => c.Id != id && c.Name.ToLower() == trimmedName.ToLower());

        if (duplicateExists)
        {
            throw new InvalidOperationException($"Category '{trimmedName}' already exists.");
        }

        category.Name = trimmedName;
        category.Description = dto.Description.Trim();
        if (!string.IsNullOrWhiteSpace(dto.IconName))
        {
            category.IconName = dto.IconName.Trim();
        }
        if (!string.IsNullOrWhiteSpace(dto.Color))
        {
            category.Color = dto.Color.Trim();
        }
        if (dto.IsActive.HasValue)
        {
            category.IsActive = dto.IsActive.Value;
        }

        await _context.SaveChangesAsync();
        return (await GetCategoryByIdAsync(id))!;
    }

    public async Task<CategoryDto> ToggleCategoryStatusAsync(int id, bool isActive)
    {
        var category = await _context.IssueCategories.FindAsync(id);
        if (category == null)
        {
            throw new KeyNotFoundException($"Category with ID {id} not found.");
        }

        category.IsActive = isActive;
        await _context.SaveChangesAsync();
        return (await GetCategoryByIdAsync(id))!;
    }

    public async Task DeleteCategoryAsync(int id)
    {
        var category = await _context.IssueCategories.FindAsync(id);
        if (category == null)
        {
            throw new KeyNotFoundException($"Category with ID {id} not found.");
        }

        var hasIssues = await _context.Issues.AnyAsync(i => i.CategoryId == id);
        if (hasIssues)
        {
            throw new InvalidOperationException("Cannot delete a category that already has reported complaints. Deactivate it instead.");
        }

        _context.IssueCategories.Remove(category);
        await _context.SaveChangesAsync();
    }
}
