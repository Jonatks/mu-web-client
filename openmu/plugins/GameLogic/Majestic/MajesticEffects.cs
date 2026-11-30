// <copyright file="MajesticEffects.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Majestic;

using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.GameLogic.Attributes;

/// <summary>
/// What the Majestic skill tree does in combat (mu-web-client ops/plan/bitacora.md, fase 2e, after Webzen's guide "4th
/// Class Skill Tree - Skill Enhance Tree"): each section raises its own skill (the rank 1 node's parent, or a master
/// skill that replaces it) with flat damage (kind 1), a share of the weapon's damage (2), of its staff rise (10) or book
/// rise (11), extra hits (3), a chance of one more hit (9), extra targets (4) and a wider area (5). Kinds 6 and 8 (cast
/// distance, no cooldown) are the client's. Fills OpenMU's <see cref="SkillHooks"/> (fork patches 0004, 0005).
/// </summary>
public static class MajesticEffects
{
    /// <summary>Sets OpenMU's hooks once. The splash hook stays empty until its damage is known.</summary>
    public static void Install()
    {
        SkillHooks.ExtraDamage ??= ExtraDamage;
        SkillHooks.ExtraHits ??= ExtraHits;
        SkillHooks.ExtraTargets ??= (player, skill) => Find(player, skill)?.Targets ?? 0;
        SkillHooks.ExtraAreaRange ??= (player, skill) => Find(player, skill)?.Area ?? 0;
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
            var full = points >= node.Max;
            var step = (int)Math.Round(value);
            bonus = node.Kind switch
            {
                1 => bonus with { Flat = bonus.Flat + value },
                2 => bonus with { Weapon = bonus.Weapon + value },
                10 => bonus with { Staff = bonus.Staff + value },
                11 => bonus with { Book = bonus.Book + value },
                9 => bonus with { HitChance = bonus.HitChance + value },
                3 when full => bonus with { Hits = bonus.Hits + step },
                4 when full => bonus with { Targets = bonus.Targets + step },
                5 when full => bonus with { Area = bonus.Area + step },
                _ => bonus,
            };
            progress.Bonuses[skill] = bonus;
        }
    }

    /// <summary>
    /// Flat damage, plus the weapon's average damage times its share, plus the skill's damage times the staff (book) rise
    /// times its share: the rise is what OpenMU multiplies wizardry (curse) by, so raising it by a share adds that much.
    /// </summary>
    private static int ExtraDamage(Player player, Skill skill, int damage)
    {
        if (Find(player, skill) is not { } bonus || player.Attributes is not { } stats)
        {
            return 0;
        }

        var weapon = (stats[Stats.MinimumPhysBaseDmgByWeapon] + stats[Stats.MaximumPhysBaseDmgByWeapon]) / 2f;
        return (int)(bonus.Flat + (weapon * bonus.Weapon / 100f)
            + (damage * stats[Stats.StaffRise] / 100f * bonus.Staff / 100f)
            + (damage * stats[Stats.BookRise] / 100f * bonus.Book / 100f));
    }

    /// <summary>The extra hits, and one more with the "Additional Damage Rate" chance.</summary>
    private static int ExtraHits(Player player, Skill skill) => Find(player, skill) is { } bonus
        ? bonus.Hits + (bonus.HitChance > 0 && Random.Shared.NextDouble() * 100 < bonus.HitChance ? 1 : 0)
        : 0;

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
    public readonly record struct Bonus(float Flat, float Weapon, float Staff, float Book, float HitChance, int Hits, int Targets, int Area);
}
