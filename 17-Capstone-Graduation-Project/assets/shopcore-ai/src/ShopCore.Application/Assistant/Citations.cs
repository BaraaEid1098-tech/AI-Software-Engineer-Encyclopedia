using System.Text.RegularExpressions;

namespace ShopCore.Application.Assistant;

public static partial class Citations
{
    [GeneratedRegex(@"\[(\d{1,2})\]")]
    private static partial Regex Marker();

    /// <summary>
    /// Which [n] marks in the answer point to a source we really sent.
    /// An invented number, or no number at all, means the answer is not grounded.
    /// </summary>
    public static (IReadOnlyList<int> Valid, bool Grounded) Check(string answer, int sourceCount)
    {
        var all = Marker().Matches(answer).Select(m => int.Parse(m.Groups[1].Value)).Distinct().Order().ToList();
        var valid = all.Where(n => n >= 1 && n <= sourceCount).ToList();
        return (valid, valid.Count > 0 && valid.Count == all.Count);
    }
}
