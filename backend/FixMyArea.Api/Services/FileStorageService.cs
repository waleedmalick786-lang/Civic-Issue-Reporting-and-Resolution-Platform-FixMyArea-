using FixMyArea.Api.Interfaces;

namespace FixMyArea.Api.Services;

public class FileStorageService : IFileStorageService
{
    private readonly IWebHostEnvironment _environment;
    private const long MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
    private static readonly string[] ALLOWED_EXTENSIONS = { ".jpg", ".jpeg", ".png", ".webp" };
    private static readonly string[] ALLOWED_MIME_TYPES = { "image/jpeg", "image/png", "image/webp", "image/jpg" };

    public FileStorageService(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    public async Task<string> SaveImageAsync(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            throw new ArgumentException("Uploaded file is empty.");
        }

        if (file.Length > MAX_FILE_SIZE_BYTES)
        {
            throw new ArgumentException($"File size exceeds maximum allowed limit of 5MB.");
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension) || !ALLOWED_EXTENSIONS.Contains(extension))
        {
            throw new ArgumentException($"Invalid file extension. Allowed formats: PNG, JPG, JPEG, WEBP.");
        }

        if (!ALLOWED_MIME_TYPES.Contains(file.ContentType.ToLowerInvariant()))
        {
            throw new ArgumentException($"Invalid file content type '{file.ContentType}'. Allowed formats: PNG, JPG, JPEG, WEBP.");
        }

        // Ensure wwwroot/uploads directory exists
        var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        // Generate unique safe filename to prevent path traversal
        var uniqueFileName = $"{Guid.NewGuid()}{extension}";
        var fullPath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var stream = new FileStream(fullPath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        return $"/uploads/{uniqueFileName}";
    }

    public async Task<string> SaveBase64ImageAsync(string base64Data)
    {
        if (string.IsNullOrWhiteSpace(base64Data))
        {
            throw new ArgumentException("Base64 string is empty.");
        }

        // Handle Data URL prefix e.g. "data:image/png;base64,..."
        var extension = ".jpg"; // default
        var rawBase64 = base64Data;

        if (base64Data.Contains(";base64,"))
        {
            var parts = base64Data.Split(";base64,");
            var header = parts[0];
            rawBase64 = parts[1];

            if (header.Contains("png")) extension = ".png";
            else if (header.Contains("webp")) extension = ".webp";
            else if (header.Contains("jpeg") || header.Contains("jpg")) extension = ".jpg";
        }

        byte[] imageBytes;
        try
        {
            imageBytes = Convert.FromBase64String(rawBase64);
        }
        catch
        {
            throw new ArgumentException("Invalid Base64 image format.");
        }

        if (imageBytes.Length > MAX_FILE_SIZE_BYTES)
        {
            throw new ArgumentException("Base64 image size exceeds maximum allowed limit of 5MB.");
        }

        var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var uniqueFileName = $"{Guid.NewGuid()}{extension}";
        var fullPath = Path.Combine(uploadsFolder, uniqueFileName);

        await File.WriteAllBytesAsync(fullPath, imageBytes);

        return $"/uploads/{uniqueFileName}";
    }

    public bool DeleteFile(string relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return false;

        var fileName = Path.GetFileName(relativePath);
        var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
        var fullPath = Path.Combine(uploadsFolder, fileName);

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
            return true;
        }

        return false;
    }
}
