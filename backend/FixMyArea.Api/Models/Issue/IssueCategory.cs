namespace FixMyArea.Api.Models.Issue;

public class IssueCategory
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string IconName { get; set; } = "Layers";
    public string Color { get; set; } = "#1E293B";
    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public ICollection<Issue> Issues { get; set; } = new List<Issue>();
}
