using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Models.Issue;

public class IssueVote
{
    public Guid IssueId { get; set; }
    public Issue Issue { get; set; } = null!;

    public string CitizenId { get; set; } = string.Empty;
    public ApplicationUser Citizen { get; set; } = null!;

    public DateTime VotedAt { get; set; } = DateTime.UtcNow;
}
