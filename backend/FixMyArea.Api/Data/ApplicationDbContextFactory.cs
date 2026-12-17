using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace FixMyArea.Api.Data;

public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
        
        // Design-time connection string to SQL Server Express FixMyAreaDb
        var connectionString = "Server=.\\SQLEXPRESS;Database=FixMyAreaDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true";
        
        optionsBuilder.UseSqlServer(connectionString);

        return new ApplicationDbContext(optionsBuilder.Options);
    }
}
