namespace FixMyArea.Api.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveImageAsync(IFormFile file);
    Task<string> SaveBase64ImageAsync(string base64Data);
    bool DeleteFile(string relativePath);
}
