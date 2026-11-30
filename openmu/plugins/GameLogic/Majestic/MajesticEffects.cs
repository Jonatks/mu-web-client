// <copyright file="MajesticEffects.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Majestic;

using MUnique.OpenMU.DataModel.Configuration;

/// <summary>
/// What the Majestic skill tree does in combat, first batch (mu-web-client ops/plan/bitacora.md, fase 2e): each section
/// raises its own skill (the rank 1 node's parent, or a master skill that replaces it) with flat damage (kind 1), damage
/// in percent of the skill's (kind 2) and extra hits (kind 3). Fills OpenMU's <see cref="SkillHooks"/> (fork patch 0004).
/// </summary>
public static class MajesticEffects
{
    /// <summary>Sets OpenMU's hooks once.</summary>
    public static void Install()
    {
        SkillHooks.ExtraDamage ??= ExtraDamage;
        SkillHooks.ExtraHits ??= ExtraHits;
    }

    /// <summary>Works out the bonuses of each section from the points on the tree.</summary>
    public static void Refresh(Player player, MajesticProgress progress)
    {
        progress.Bonuses.Clear();
        if (MajesticSkillTree.Of(player.SelectedCharacter?.CharacterClass?.Number ?? 255) is not { } nodes)
        {
            return;
        }

        foreach (var node in nodes)
        {
            var points = progress.TreePointsOf(node.Key);
            if (points <= 0 || node.Kind == 0
                || Array.Find(nodes, n => n.Section == node.Section && n.Rank == 1) is not { } first)
            {
                continue;
            }

            var skill = first.Parents.Length > 0 ? first.Parents[0].Skill : first.Skill;
            var bonus = progress.Bonuses.TryGetValue(skill, out var b) ? b : default;
            var value = MajesticSkillTree.Value(node.Formula, points);
            bonus = node.Kind switch
            {
                1 => bonus with { Flat = bonus.Flat + value },
                2 => bonus with { Percent = bonus.Percent + value },
                3 when points >= node.Max => bonus with { Hits = bonus.Hits + (int)Math.Round(value) },
                _ => bonus,
            };
            progress.Bonuses[skill] = bonus;
        }
    }

    private static int ExtraDamage(Player player, Skill skill, int damage) =>
        Find(player, skill) is { } bonus ? (int)(bonus.Flat + (damage * bonus.Percent / 100f)) : 0;

    private static int ExtraHits(Player player, Skill skill) => Find(player, skill)?.Hits ?? 0;

    /// <summary>The bonus of the section of a skill: the skill itself or one it replaces (master skills).</summary>
    private static Bonus? Find(Player player, Skill skill)
    {
        if (MajesticExperiencePlugIn.Cached(player) is not { Bonuses.Count: > 0 } progress)
        {
            return null;
        }

        for (Skill? s = skill; s is not null; s = s.MasterDefinition?.ReplacedSkill)
        {
            if (progress.Bonuses.TryGetValue(s.Number, out var bonus))
            {
                return bonus;
            }
        }

        return null;
    }

    /// <summary>What a section adds to its skill.</summary>
    public readonly record struct Bonus(float Flat, float Percent, int Hits);
}
