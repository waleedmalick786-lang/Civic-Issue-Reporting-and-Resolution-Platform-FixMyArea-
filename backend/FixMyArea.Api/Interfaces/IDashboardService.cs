using FixMyArea.Api.DTOs.Dashboard;

namespace FixMyArea.Api.Interfaces;

public interface IDashboardService
{
    Task<CitizenDashboardDto> GetCitizenDashboardAsync(string citizenUserId);
    Task<OfficerDashboardDto> GetOfficerDashboardAsync(string officerUserId);
    Task<WorkerDashboardDto> GetWorkerDashboardAsync(string workerUserId);
    Task<AdminDashboardDto> GetAdminDashboardAsync();
}
