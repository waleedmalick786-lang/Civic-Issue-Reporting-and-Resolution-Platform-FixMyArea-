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
            throw new ArgumentException("File size exceeds maximum allowed limit of 5MB.");
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension) || !ALLOWED_EXTENSIONS.Contains(extension))
        {
            throw new ArgumentException("Invalid file extension. Allowed formats: PNG, JPG, JPEG, WEBP.");
        }

        if (!ALLOWED_MIME_TYPES.Contains(file.ContentType.ToLowerInvariant()))
        {
            throw new ArgumentException($"Invalid file content type '{file.ContentType}'. Allowed formats: PNG, JPG, JPEG, WEBP.");
        }

        // Security Check: Verify magic header bytes to reject executable binary signatures
        using (var headerStream = file.OpenReadStream())
        {
            byte[] header = new byte[8];
            int bytesRead = await headerStream.ReadAsync(header, 0, header.Length);

            if (!IsValidImageHeader(header, extension))
            {
                throw new ArgumentException("Security validation failed: File binary header does not match valid image format.");
            }
        }

        // Ensure wwwroot/uploads directory exists
        var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        // Generate unique server-side GUID filename to prevent path traversal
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

        var extension = ".jpg";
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

        if (!IsValidImageHeader(imageBytes, extension))
        {
            throw new ArgumentException("Security validation failed: Base64 content does not match valid image format.");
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

        // Strip leading slash or path characters to prevent directory traversal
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

    private static bool IsValidImageHeader(byte[] header, string extension)
    {
        if (header.Length < 4) return false;

        // JPEG: FF D8 FF
        if ((extension == ".jpg" || extension == ".jpeg") && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
        {
            return true;
        }

        // PNG: 89 50 4E 47 (137 80 78 71)
        if (extension == ".png" && header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47)
        {
            return true;
        }

        // WEBP: RIFF header starts with 52 49 46 46 (82 73 70 70)
        if (extension == ".webp" && header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46)
        {
            return true;
        }

        // Generic fallback check for common image binary headers
        if (header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF) return true; // JPEG
        if (header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47) return true; // PNG
        if (header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46) return true; // WEBP

        return false;
    }
}
