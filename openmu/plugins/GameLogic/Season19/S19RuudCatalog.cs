// <copyright file="S19RuudCatalog.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

// Generado por ops/faseS/gen_ruud.py: no se edita a mano.

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.PlugIns;

/// <summary>The Season 19 Ruud shop (Shop(50)_Ruud_Shop.xml and RuudPrice.xml), for the classes OpenMU has.</summary>
internal static class S19RuudCatalog
{
    /// <summary>Class (0 to 6, 15 for all), group, number, Ruud price, skill, durability.</summary>
    public static readonly (byte Class, byte Group, short Number, int Price, bool Skill, byte Durability)[] Products =
    [
        (0, 13, 359, 50000, false, 0), // Bloodangel Armor of Sealed Transcendence
        (0, 13, 360, 50000, false, 0), // Bloodangel Helm of Sealed Transcendence
        (0, 13, 361, 50000, false, 0), // Bloodangel Pants of Sealed Transcendence
        (0, 13, 362, 50000, false, 0), // Bloodangel Gloves of Sealed Transcendence
        (0, 5, 41, 100000, false, 0), // Bloodangel Staff
        (0, 12, 290, 1000, false, 0), // Scroll of Meteor Strike(Grand Master)
        (0, 12, 291, 1000, false, 0), // Scroll of Meteor Storm
        (0, 12, 292, 1000, false, 0), // Scroll of Soul Seeker
        (1, 13, 396, 50000, false, 0), // Bloodangel Armor of Sealed Defense(Belief)
        (1, 13, 395, 50000, false, 0), // Bloodangel Helm of Sealed Defense(Belief)
        (1, 13, 397, 50000, false, 0), // Bloodangel Pants of Sealed Defense(Belief)
        (1, 13, 398, 50000, false, 0), // Bloodangel Boots of Sealed Defense(Belief)
        (1, 13, 351, 50000, false, 0), // Bloodangel Armor of Sealed Fury
        (1, 13, 352, 50000, false, 0), // Bloodangel Helm of Sealed Fury
        (1, 13, 353, 50000, false, 0), // Bloodangel Pants of Sealed Fury
        (1, 13, 354, 50000, false, 0), // Bloodangel Boots of Sealed Fury
        (1, 0, 42, 100000, false, 0), // Bloodangel Sword
        (1, 12, 289, 1000, false, 0), // Orb of Fire Blow
        (1, 14, 499, 30000, false, 0), // Attacker type Knight Transform Scroll
        (1, 14, 500, 10000, false, 0), // Defense type Knight Transform Scroll
        (1, 12, 486, 1000, false, 0), // Orb of Sword Blow
        (1, 6, 44, 100000, false, 0), // Bloodangel Shield
        (2, 6, 34, 100000, false, 0), // Bloodangel Fairy Shield
        (2, 13, 363, 50000, false, 0), // Bloodangel Armor of Sealed Flurry
        (2, 13, 364, 50000, false, 0), // Bloodangel Helm of Sealed Flurry
        (2, 13, 365, 50000, false, 0), // Bloodangel Pants of Sealed Flurry
        (2, 13, 366, 50000, false, 0), // Bloodangel Gloves of Sealed Flurry
        (2, 13, 367, 30000, false, 0), // Bloodangel Armor of Sealed Redemption
        (2, 13, 368, 30000, false, 0), // Bloodangel Helm of Sealed Redemption
        (2, 13, 369, 30000, false, 0), // Bloodangel Pants of Sealed Redemption
        (2, 13, 370, 30000, false, 0), // Bloodangel Gloves of Sealed Redemption
        (2, 14, 394, 30000, false, 0), // Attacker Type Elf Transform Scroll
        (2, 14, 395, 10000, false, 0), // Supporter Type Elf Transform Scroll
        (2, 4, 28, 100000, false, 0), // Bloodangel Bow
        (2, 12, 293, 1000, false, 0), // Orb of Focus Shot
        (2, 12, 167, 1000, false, 0), // Orb of Raining Arrow
        (2, 12, 168, 1000, false, 0), // Orb of Dex Booster
        (2, 12, 169, 1000, false, 0), // Orb of Holy Bolt
        (2, 12, 170, 1000, false, 0), // Orb of Elemental Attack Enhancement
        (2, 12, 171, 1000, false, 0), // Orb of Elemental Defense Enhancement
        (3, 13, 371, 50000, false, 0), // Bloodangel Armor of Sealed Extremity
        (3, 13, 372, 50000, false, 0), // Bloodangel Boots of Sealed Extremity
        (3, 13, 373, 50000, false, 0), // Bloodangel Pants of Sealed Extremity
        (3, 13, 374, 50000, false, 0), // Bloodangel Gloves of Sealed Extremity
        (3, 13, 375, 30000, false, 0), // Bloodangel Armor of Sealed Captivation
        (3, 13, 376, 30000, false, 0), // Bloodangel Boots of Sealed Captivation
        (3, 13, 377, 30000, false, 0), // Bloodangel Pants of Sealed Captivation
        (3, 13, 378, 30000, false, 0), // Bloodangel Gloves of Sealed Captivation
        (3, 5, 41, 100000, false, 0), // Bloodangel Staff
        (3, 0, 44, 100000, false, 0), // Bloodangel Magic Sword
        (3, 0, 89, 100000, false, 0), // Bloodangel Magic Two-Handed Sword
        (3, 14, 396, 30000, false, 0), // Gladiator Type Magic Knight Transform Scroll
        (3, 14, 397, 10000, false, 0), // Mage Type Magic Knight Transform Scroll
        (3, 12, 297, 1000, false, 0), // Orb of Ice Blood
        (3, 12, 298, 1000, false, 0), // Orb of Fire Blood
        (3, 12, 299, 1000, false, 0), // Scroll of Dark Blast
        (3, 12, 300, 1000, false, 0), // Scroll of Meteor Strike(Dual Master)
        (3, 12, 162, 1000, false, 0), // Orb of Chaos Blade
        (3, 12, 163, 1000, false, 0), // Scroll of Havok Spear
        (4, 13, 379, 50000, false, 0), // Bloodangel Armor of Sealed Conquest
        (4, 13, 380, 50000, false, 0), // Bloodangel Helm of Sealed Conquest
        (4, 13, 381, 50000, false, 0), // Bloodangel Pants of Sealed Conquest
        (4, 13, 382, 50000, false, 0), // Bloodangel Gloves of Sealed Conquest
        (4, 2, 30, 100000, false, 0), // Bloodangel Scepter
        (4, 6, 70, 100000, false, 0), // Blood Angel Lord Shield
        (4, 12, 303, 1000, false, 0), // Scroll of Wind Soul
        (4, 15, 67, 1000, false, 0), // Scroll of Spirit Blast
        (5, 13, 387, 50000, false, 0), // Bloodangel Armor of Sealed Honor
        (5, 13, 388, 50000, false, 0), // Bloodangel Helm of Sealed Honor
        (5, 13, 389, 50000, false, 0), // Bloodangel Pants of Sealed Honor
        (5, 13, 390, 50000, false, 0), // Bloodangel Gloves of Sealed Honor
        (5, 5, 43, 100000, false, 0), // Bloodangel Stick
        (5, 5, 57, 100000, false, 0), // Book of Bloodangel
        (5, 12, 295, 1000, false, 0), // Parchment of Fire Beast
        (5, 12, 296, 1000, false, 0), // Parchment of Aqua Beast
        (5, 15, 45, 1000, false, 0), // Death Scythe Parchment
        (6, 13, 391, 50000, false, 0), // Bloodangel Armor of Sealed Destruction
        (6, 13, 392, 50000, false, 0), // Bloodangel Helm of Sealed Destruction
        (6, 13, 393, 50000, false, 0), // Bloodangel Pants of Sealed Destruction
        (6, 13, 394, 50000, false, 0), // Bloodangel Boots of Sealed Destruction
        (6, 0, 46, 100000, true, 0), // Bloodangel Claws
        (6, 12, 305, 1000, false, 0), // Parchment of Dark Phoenix Shot
        (6, 12, 413, 1000, false, 0), // Spirit Hook Parchment
        (15, 15, 100, 75000, false, 0), // Chef Chicken (Evolved)
        (15, 14, 341, 50000, false, 0), // Darkangel Soul
        (15, 14, 364, 5000, false, 0), // Socket Upgrade Note
        (15, 14, 384, 1000, false, 0), // Sphere Upgrade Rune Capsule
        (15, 14, 386, 100000, false, 0), // Darkangel Anvil
        (15, 14, 389, 50000, false, 0), // Holyangel Soul
        (15, 14, 415, 50000, false, 0), // Awakening Soul
        (15, 14, 416, 100000, false, 0), // Holyangel Anvil
        (15, 12, 407, 1000, false, 0), // [Bound]Loch's Magic Solution
        (15, 12, 409, 75000, false, 0), // [Bound]Condor's Magic Solution
        (15, 14, 390, 2500, false, 5), // Spirit Nixie's Shard
        (15, 14, 450, 100000, false, 0), // Soul Anvil
        (15, 14, 449, 50000, false, 0), // Frost Soul
        (15, 14, 495, 100000, false, 0), // Blue Eye Anvil
        (15, 14, 502, 100000, false, 0), // Silver Heart Anvil
        (15, 14, 501, 50000, false, 0), // Manticore's Soul
        (15, 14, 458, 25000, false, 0), // Casting Mold of Forefathers
        (15, 14, 494, 50000, false, 0), // Forefathers Soul
        (15, 14, 460, 400, false, 0), // [Lv.1]Monster Soul Converter
        (15, 14, 461, 500, false, 0), // [Lv.2]Monster Soul Converter
        (15, 14, 462, 600, false, 0), // [Lv.3]Monster Soul Converter
        (15, 14, 463, 700, false, 0), // [Lv.4]Monster Soul Converter
        (15, 14, 464, 800, false, 0), // [Lv.5]Monster Soul Converter
        (15, 14, 497, 25000, false, 0), // Casting Mold of Glory
        (15, 15, 127, 25000, false, 0), // Casting Mold of Blood
        (15, 14, 498, 50000, false, 0), // Ice Dragon Seal
        (15, 14, 510, 50000, false, 0), // Fierce Lion Seal
        (15, 12, 509, 30000, false, 0), // Pentagram Emblem
        (15, 12, 510, 20000, false, 0), // Errtel Emblem
        (15, 12, 82, 100000, false, 0), // Manticore Anvil
        (15, 12, 81, 50000, false, 0), // Brilliant's Soul
        (15, 15, 128, 25000, false, 0), // Casting Mold of Allurement
        (15, 15, 129, 50000, false, 0), // Shining Tail Seal
        (15, 12, 85, 50000, false, 0), // Apocalypse Soul
        (15, 12, 86, 100000, false, 0), // Brilliant Anvil
        (15, 15, 101, 25000, false, 0), // Casting Mold of Unity
        (15, 15, 102, 50000, false, 0), // Ullr Seal
        (15, 12, 96, 50000, false, 0), // Lightning Soul
        (15, 12, 92, 100000, false, 0), // Apocalypse Anvil
        (15, 15, 104, 50000, false, 0), // Pure Wing Core (Type 1) Design
        (15, 15, 105, 1200, false, 0), // Wing Core Upgrade Stone
        (15, 15, 110, 50000, false, 0), // Leviathan's Seal
        (15, 15, 111, 25000, false, 0), // Verdant Frame
        (15, 12, 97, 100000, false, 0), // Lightning Anvil
        (15, 15, 112, 150000, false, 0), // Temple Guard Anvil
        (15, 15, 113, 75000, false, 0), // Temple Guard Soul
        (15, 15, 114, 150000, false, 0), // Temple Guard Anvil (Wrath)
        (15, 15, 115, 150000, false, 0), // Temple Guard Anvil (Belief)
        (15, 15, 116, 150000, false, 0), // Temple Guard Anvil (Wizard)
        (15, 15, 117, 150000, false, 0), // Temple Guard Anvil (Magic)
        (15, 15, 118, 150000, false, 0), // Temple Guard Anvil (White Wizard)
    ];

    /// <summary>Ruud per box: group, number.</summary>
    public static readonly Dictionary<(byte Group, short Number), int> Boxes = new()
    {
        [(14, 400)] = 10,
        [(14, 401)] = 50,
        [(14, 402)] = 100,
        [(14, 447)] = 2000,
        [(14, 448)] = 3000,
        [(14, 485)] = 500,
        [(14, 486)] = 1500,
        [(14, 489)] = 400,
        [(15, 103)] = 10000,
    };
}

/// <summary>Ruud Box (10) (14/400): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 10", Description = "Ruud Box (10) gives 10 Ruud.")]
[Guid("e7f1d381-c357-51f1-a868-521461b11686")]
public class S19RuudBox14x400 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(400, 14);

    /// <inheritdoc />
    protected override int Amount => 10;
}

/// <summary>Ruud Box (50) (14/401): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 50", Description = "Ruud Box (50) gives 50 Ruud.")]
[Guid("3c5049f6-3f5b-5d1b-9c70-c072dec48ba0")]
public class S19RuudBox14x401 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(401, 14);

    /// <inheritdoc />
    protected override int Amount => 50;
}

/// <summary>Ruud Box (100) (14/402): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 100", Description = "Ruud Box (100) gives 100 Ruud.")]
[Guid("f13a0975-2e95-5a85-bef9-f9ffca44895f")]
public class S19RuudBox14x402 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(402, 14);

    /// <inheritdoc />
    protected override int Amount => 100;
}

/// <summary>Ruud Box (2 (14/447): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 2000", Description = "Ruud Box (2 gives 2000 Ruud.")]
[Guid("7cb6984f-c039-5afa-932a-1ebca52cd6c4")]
public class S19RuudBox14x447 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(447, 14);

    /// <inheritdoc />
    protected override int Amount => 2000;
}

/// <summary>Ruud Box (3 (14/448): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 3000", Description = "Ruud Box (3 gives 3000 Ruud.")]
[Guid("7f62c4ba-0b92-5e45-b5f3-c02be45b9f96")]
public class S19RuudBox14x448 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(448, 14);

    /// <inheritdoc />
    protected override int Amount => 3000;
}

/// <summary>Ruud Box (500) (14/485): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 500", Description = "Ruud Box (500) gives 500 Ruud.")]
[Guid("a472b8ba-6905-537e-acbb-edbe4cd76519")]
public class S19RuudBox14x485 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(485, 14);

    /// <inheritdoc />
    protected override int Amount => 500;
}

/// <summary>Ruud Box (1 (14/486): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 1500", Description = "Ruud Box (1 gives 1500 Ruud.")]
[Guid("8533c3ae-fa99-557d-9dc0-0cbdd24d342c")]
public class S19RuudBox14x486 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(486, 14);

    /// <inheritdoc />
    protected override int Amount => 1500;
}

/// <summary>Ruud Box (400) (14/489): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 400", Description = "Ruud Box (400) gives 400 Ruud.")]
[Guid("87880a91-7fd4-5ce7-8d0d-73261f4360ed")]
public class S19RuudBox14x489 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(489, 14);

    /// <inheritdoc />
    protected override int Amount => 400;
}

/// <summary>Ruud Box (10000) (15/103): adds its Ruud.</summary>
[PlugIn]
[Display(Name = "Ruud Box 10000", Description = "Ruud Box (10000) gives 10000 Ruud.")]
[Guid("e42bec65-ea46-544a-b93f-c2f64fbfff7d")]
public class S19RuudBox15x103 : S19RuudBoxConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(103, 15);

    /// <inheritdoc />
    protected override int Amount => 10000;
}
