// <copyright file="S19PentagramCatalog.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

// Generado por ops/faseS/gen_pentagram.py: no se edita a mano.

namespace MUnique.OpenMU.GameLogic.Season19;

/// <summary>The pentagrams and the errtels of the Season 19 (Item/Pentagram and ItemList.xml): elemental damage and defense of each.</summary>
internal static class S19PentagramCatalog
{
    /// <summary>Pentagram item number (group 12): elemental damage, elemental defense and the level it asks for.</summary>
    public static readonly Dictionary<short, (int Damage, int Defense, int ReqLevel)> Pentagrams = new()
    {
        [200] = (20, 40, 100), // Muren's Book of Magic
        [201] = (40, 60, 150), // Scroll of Etramu
        [202] = (40, 60, 150), // Lorencia Knights' Iron Shield
        [203] = (50, 70, 180), // Iron Shield of the Magic
        [204] = (50, 70, 150), // Hero Elixir
        [205] = (50, 70, 180), // Brave Hero Elixir
        [206] = (50, 70, 150), // Gladiator's Dagger
        [207] = (50, 70, 180), // Merciless Gladiator's Dagger
        [208] = (230, 180, 300), // Kundun's Madness Blade
        [209] = (230, 180, 300), // Kundun's Magic Spell Scroll
        [210] = (230, 180, 300), // Empire Guardians' Stronghold
        [211] = (230, 180, 300), // Ancient Icarus Scroll
        [212] = (260, 220, 300), // Arca's Prophecy
        [213] = (260, 220, 300), // Antonia's Sword
        [214] = (260, 220, 300), // Kundun's Seal Scroll
        [215] = (5, 5, 1), // Pentagram for Beginners
        [216] = (50, 70, 150), // Iron Shield (Bound)
        [217] = (50, 70, 180), // Thoughtful Sage's Jewel
        [218] = (50, 70, 300), // Magic Spell Scroll (Bound)
        [306] = (230, 180, 300), // Runedil's Goldentune Harp
        [307] = (230, 180, 300), // Lemuria's Orb
        [308] = (230, 180, 300), // Norrwen's Bloodstring Lyra
        [500] = (266, 216, 800), // Brilliant Orb (I)
        [503] = (296, 256, 800), // Antonia's Sword (I)
    };

    /// <summary>Errtel item number (group 12): the kind (0 Anger, 1 Blessing, 2 Integrity, 3 Divinity, 4 Radiance), elemental damage and defense.</summary>
    public static readonly Dictionary<short, (int Kind, int Damage, int Defense)> Errtels = new()
    {
        [221] = (0, 12, 14), // Errtel of Anger
        [222] = (0, 2, 2), // Errtel of Anger for Beginners
        [231] = (1, 12, 14), // Errtel of Blessing
        [232] = (1, 2, 2), // Errtel of Blessing for Beginners
        [241] = (2, 12, 14), // Errtel of Integrity
        [242] = (2, 2, 2), // Errtel of Integrity for Beginners
        [251] = (3, 12, 14), // Errtel of Divinity
        [252] = (3, 2, 2), // Errtel of Divinity for Beginners
        [261] = (4, 0, 0), // Errtel of Radiance
        [505] = (0, 28, 30), // Errtel of Anger (I)
        [506] = (1, 28, 30), // Errtel of Blessing (I)
        [507] = (2, 28, 30), // Errtel of Integrity (I)
        [508] = (3, 28, 30), // Errtel of Divinity (I)
    };
}
