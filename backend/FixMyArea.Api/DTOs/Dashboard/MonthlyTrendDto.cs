namespace FixMyArea.Api.DTOs.Dashboard;

public class MonthlyTrendDto
{
    public string Month { get; set; } = string.Empty; // e.g., "Jan"
    public int Year { get; set; }
    public int Reported { get; set; } // Formatted for Recharts "reported"
    public int Resolved { get; set; } // Formatted for Recharts "resolved"
}
