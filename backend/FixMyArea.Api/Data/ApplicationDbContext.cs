using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Models.User;
using FixMyArea.Api.Models.Department;
using FixMyArea.Api.Models.Issue;
using FixMyArea.Api.Models.Assignment;
using FixMyArea.Api.Models.Comment;
using FixMyArea.Api.Models.Notification;
using FixMyArea.Api.Models.Feedback;

namespace FixMyArea.Api.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<Department> Departments => Set<Department>();
    public DbSet<IssueCategory> IssueCategories => Set<IssueCategory>();
    public DbSet<Issue> Issues => Set<Issue>();
    public DbSet<IssueImage> IssueImages => Set<IssueImage>();
    public DbSet<IssueEvidence> IssueEvidences => Set<IssueEvidence>();
    public DbSet<IssueStatusHistory> IssueStatusHistories => Set<IssueStatusHistory>();
    public DbSet<IssueComment> IssueComments => Set<IssueComment>();
    public DbSet<IssueVote> IssueVotes => Set<IssueVote>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<CitizenFeedback> CitizenFeedbacks => Set<CitizenFeedback>();
    public DbSet<AbuseReport> AbuseReports => Set<AbuseReport>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Unique Indexes
        builder.Entity<Department>()
            .HasIndex(d => d.Code)
            .IsUnique();

        builder.Entity<IssueCategory>()
            .HasIndex(c => c.Name)
            .IsUnique();

        builder.Entity<Issue>()
            .HasIndex(i => i.TrackingNumber)
            .IsUnique();

        // Composite Key for Upvotes (Prevents duplicate upvoting per citizen)
        builder.Entity<IssueVote>()
            .HasKey(v => new { v.IssueId, v.CitizenId });

        // User -> Department Relationship
        builder.Entity<ApplicationUser>()
            .HasOne(u => u.Department)
            .WithMany(d => d.StaffMembers)
            .HasForeignKey(u => u.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        // Issue Relationships
        builder.Entity<Issue>()
            .HasOne(i => i.Citizen)
            .WithMany(u => u.ReportedIssues)
            .HasForeignKey(i => i.CitizenId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Issue>()
            .HasOne(i => i.AssignedWorker)
            .WithMany(u => u.AssignedWorkerIssues)
            .HasForeignKey(i => i.AssignedWorkerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Issue>()
            .HasOne(i => i.Department)
            .WithMany(d => d.DepartmentIssues)
            .HasForeignKey(i => i.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Issue>()
            .HasOne(i => i.Category)
            .WithMany(c => c.Issues)
            .HasForeignKey(i => i.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // 1-to-1 Issue -> IssueEvidence
        builder.Entity<Issue>()
            .HasOne(i => i.Evidence)
            .WithOne(e => e.Issue)
            .HasForeignKey<IssueEvidence>(e => e.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        // 1-to-1 Issue -> CitizenFeedback
        builder.Entity<Issue>()
            .HasOne(i => i.Feedback)
            .WithOne(f => f.Issue)
            .HasForeignKey<CitizenFeedback>(f => f.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        // Issue -> Images (Cascade Delete)
        builder.Entity<IssueImage>()
            .HasOne(img => img.Issue)
            .WithMany(i => i.Images)
            .HasForeignKey(img => img.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        // Issue -> StatusHistory (Cascade Delete)
        builder.Entity<IssueStatusHistory>()
            .HasOne(sh => sh.Issue)
            .WithMany(i => i.StatusHistory)
            .HasForeignKey(sh => sh.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        // Issue -> Comments
        builder.Entity<IssueComment>()
            .HasOne(c => c.Issue)
            .WithMany(i => i.Comments)
            .HasForeignKey(c => c.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Entity<IssueComment>()
            .HasOne(c => c.Author)
            .WithMany(u => u.Comments)
            .HasForeignKey(c => c.AuthorId)
            .OnDelete(DeleteBehavior.Restrict);

        // Upvotes
        builder.Entity<IssueVote>()
            .HasOne(v => v.Issue)
            .WithMany(i => i.Votes)
            .HasForeignKey(v => v.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Entity<IssueVote>()
            .HasOne(v => v.Citizen)
            .WithMany(u => u.Votes)
            .HasForeignKey(v => v.CitizenId)
            .OnDelete(DeleteBehavior.Restrict);

        // Notifications
        builder.Entity<Notification>()
            .HasOne(n => n.User)
            .WithMany(u => u.Notifications)
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Abuse Reports
        builder.Entity<AbuseReport>()
            .HasOne(ar => ar.Issue)
            .WithMany(i => i.AbuseReports)
            .HasForeignKey(ar => ar.IssueId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Entity<AbuseReport>()
            .HasOne(ar => ar.ReportedByUser)
            .WithMany()
            .HasForeignKey(ar => ar.ReportedByUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
