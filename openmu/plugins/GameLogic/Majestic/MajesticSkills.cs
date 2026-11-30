// <copyright file="MajesticSkills.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Majestic;

/// <summary>
/// Spending Majestic points on the skill tree (<see cref="MajesticSkillTree"/>) with the Season 19 rules. The same rules
/// are in the client (src/modules/skills/majesticSkillRules.ts); see mu-web-client ops/plan/bitacora.md, fase 2e.
/// </summary>
public static class MajesticSkills
{
    /// <summary>What the next point on a node costs: its <c>Req</c> for the first, then 1; 0 when it is full.</summary>
    public static int Cost(MajesticSkillTree.Node node, int points) =>
        node.Max <= 0 || points >= node.Max ? 0 : points == 0 ? Math.Max(1, node.Req) : 1;

    /// <summary>
    /// Whether a node is open: its tree parents (same section) have their points (-1: any) and its character skills are learned
    /// (master skills at their level); a node other nodes link to needs one of them at its <c>Next</c> points (a branch
    /// point passes when its own link-in does); and a branch choice is closed once its sibling has points.
    /// </summary>
    public static bool IsOpen(MajesticSkillTree.Node[] nodes, MajesticSkillTree.Node node, Func<int, int> pointsOf, Func<int, int, bool> hasSkill)
    {
        foreach (var parent in node.Parents)
        {
            var inTree = Array.Find(nodes, n => n.Section == node.Section && n.Skill == parent.Skill);
            if (inTree is not null ? pointsOf(inTree.Key) < Math.Max(1, parent.Points) : !hasSkill(parent.Skill, parent.Points))
            {
                return false;
            }
        }

        return LinkOpen(nodes, node, pointsOf, 0);
    }

    /// <summary>Spends on a node when it is open and the points are there. Returns whether it did.</summary>
    public static bool Spend(Player player, MajesticProgress progress, int section, int id)
    {
        if (MajesticSkillTree.Of(player.SelectedCharacter?.CharacterClass?.Number ?? 255) is not { } nodes
            || Array.Find(nodes, n => n.Section == section && n.Id == id) is not { Skill: >= 0 } node)
        {
            return false;
        }

        var points = progress.TreePointsOf(node.Key);
        var cost = Cost(node, points);
        if (cost == 0 || progress.Points < cost || !IsOpen(nodes, node, progress.TreePointsOf, (skill, level) => HasSkill(player, skill, level)))
        {
            return false;
        }

        progress.Points -= cost;
        progress.TreePoints[node.Key] = points + cost;
        MajesticEffects.Refresh(player, progress);
        return true;
    }

    private static bool LinkOpen(MajesticSkillTree.Node[] nodes, MajesticSkillTree.Node node, Func<int, int> pointsOf, int depth)
    {
        var from = Array.FindAll(nodes, n => n.Section == node.Section && Array.IndexOf(n.Links, node.Id) >= 0);
        if (from.Any(b => b.Group == 3 && b.Links.Any(other => other != node.Id && pointsOf(MajesticSkillTree.Key(node.Section, other)) > 0)))
        {
            return false;
        }

        return from.Length == 0 || from.Any(n => n.Group == 3
            ? depth < 4 && LinkOpen(nodes, n, pointsOf, depth + 1)
            : pointsOf(n.Key) >= Math.Max(1, n.Next));
    }

    private static bool HasSkill(Player player, int skill, int level) =>
        player.SkillList?.GetSkill((ushort)skill) is { } entry && (level <= 0 || entry.Level >= level);
}
