// <copyright file="S19EarringCatalog.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

// Generado por ops/faseS/gen_earring.py: no se edita a mano.

namespace MUnique.OpenMU.GameLogic.Season19;

/// <summary>One earring of the Season 19 (12/449 to 12/463): its side (1 left, 2 right), its tier, the base attack, the level it asks for and its five random options.</summary>
/// <param name="Side">1 left, 2 right.</param>
/// <param name="Tier">The tier, 1 to 7 (the earring set bonus needs both sides of the same tier).</param>
/// <param name="Min">The base minimum attack, wizardry and curse.</param>
/// <param name="Max">The base maximum attack, wizardry and curse.</param>
/// <param name="ReqLevel">The level plus master level the earring asks for.</param>
/// <param name="Options">The option ids it can roll.</param>
/// <param name="Kinds">The value table of each option.</param>
/// <param name="Rates">The chance (percent) of having at least 1, 2, 3, 4 and 5 options.</param>
public readonly record struct S19EarringInfo(byte Side, byte Tier, int Min, int Max, int ReqLevel, byte[] Options, byte[] Kinds, byte[] Rates);

/// <summary>The earrings of the Season 19 (Item/Earring and FormulaData.xml type 9).</summary>
internal static class S19EarringCatalog
{
    /// <summary>Earring item number (group 12) to its data.</summary>
    public static readonly Dictionary<short, S19EarringInfo> Earrings = new()
    {
        [449] = new(1, 1, 17, 20, 300, [19, 23, 18, 16, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Earring of Wrath (Left)
        [450] = new(1, 2, 66, 69, 700, [19, 28, 29, 30, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Earring of Forefathers (Left)
        [451] = new(1, 3, 132, 135, 750, [19, 28, 29, 30, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Earring of Glory(Left)
        [452] = new(1, 4, 198, 201, 800, [19, 28, 29, 30, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Earring of Blood (Left)
        [453] = new(1, 5, 264, 267, 850, [19, 28, 29, 30, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Earring of Allurement (Left)
        [454] = new(1, 6, 330, 333, 900, [19, 28, 29, 30, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Earring of Unity (Left)
        [455] = new(1, 7, 396, 399, 950, [19, 28, 29, 30, 11], [1, 4, 6, 6, 0], [100, 30, 5, 0, 0]), // Verdant Earring (L)
        [457] = new(2, 1, 37, 40, 700, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Earring of Wrath (Right)
        [458] = new(2, 2, 106, 109, 750, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Earring of Forefathers (Right)
        [459] = new(2, 3, 172, 175, 800, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Earring of Glory(Right)
        [460] = new(2, 4, 238, 241, 850, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Earring of Blood (Right)
        [461] = new(2, 5, 304, 307, 900, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Earring of Allurement (Right)
        [462] = new(2, 6, 370, 373, 950, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Earring of Unity (Right)
        [463] = new(2, 7, 436, 439, 1000, [9, 17, 15, 14, 12], [5, 2, 2, 3, 0], [100, 30, 5, 0, 0]), // Verdant Earring (R)
    };

    /// <summary>Earring number to its combination: the number it becomes, the casting mold (group, number) and the most options it keeps.</summary>
    public static readonly Dictionary<short, (short Next, byte MoldGroup, short MoldNumber)> Combos = new()
    {
        [449] = (450, 14, 458),
        [450] = (451, 14, 497),
        [451] = (452, 15, 127),
        [452] = (453, 15, 128),
        [453] = (454, 15, 101),
        [454] = (455, 15, 111),
        [457] = (458, 14, 458),
        [458] = (459, 14, 497),
        [459] = (460, 15, 127),
        [460] = (461, 15, 128),
        [461] = (462, 15, 101),
        [462] = (463, 15, 111),
    };

    /// <summary>The chance (percent) of a combination by the level of the earring (0 when it is too low to combine).</summary>
    public static readonly byte[] ComboRate = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 60, 70, 80, 90, 100];

    /// <summary>The most options a combined earring gets.</summary>
    public const int ComboMaxOptions = 3;

    /// <summary>The jewels a combination takes besides the mold: group, number and how many.</summary>
    public static readonly (byte Group, short Number, int Count)[] ComboJewels = [(14, 13, 20), (14, 14, 20), (12, 15, 1), (14, 22, 1)];

    /// <summary>The value of a value table (0 to 8) for a tier (1 to 7); 0 when the table has none.</summary>
    public static readonly int[][] Values =
    [
        [0, 200, 400, 600, 800, 1000, 1000, 1000],
        [0, 17, 19, 21, 23, 25, 27, 29],
        [0, 4, 5, 6, 7, 8, 9, 10],
        [0, 10, 10, 10, 10, 10, 10, 10],
        [0, 20, 0, 2, 4, 7, 10, 13],
        [0, 7, 7, 7, 7, 7, 7, 7],
        [0, 35, 1, 3, 5, 8, 11, 14],
        [0, 1, 2, 3, 4, 5, 6, 7],
        [0, 0, 0, 0, 6, 9, 12, 15],
    ];

    /// <summary>The mastery formulas ((level * Mul) + Add) / Div by id.</summary>
    public static readonly (int Mul, int Add, double Div)[] Formulas =
    [
        (5, 70, 1.8d),
        (5, 65, 1.0d),
        (5, 102, 1.8d),
        (5, 95, 1.0d),
        (5, 134, 1.8d),
        (5, 125, 1.0d),
        (6, 60, 1.0d),
        (5, 166, 1.8d),
        (5, 155, 1.0d),
        (6, 70, 1.0d),
        (5, 198, 1.8d),
        (5, 185, 1.0d),
        (6, 80, 1.0d),
        (5, 230, 1.8d),
        (5, 215, 1.0d),
        (6, 90, 1.0d),
    ];

    /// <summary>The formula ids of the mastery options per tier (attack, excellent and critical, set damage; -1 none).</summary>
    public static readonly int[][] Mastery =
    [
        [-1, -1, -1],
        [-1, -1, -1],
        [0, 1, -1],
        [2, 3, -1],
        [4, 5, 6],
        [7, 8, 9],
        [10, 11, 12],
        [13, 14, 15],
    ];

    /// <summary>The set bonus per tier when both earrings are worn: three (option, value table) pairs, option -1 when none.</summary>
    public static readonly (int Option, int Kind)[][] SetBonus =
    [
        [(-1, -1), (-1, -1), (-1, -1)],
        [(21, 7), (24, 2), (-1, -1)],
        [(21, 7), (24, 2), (-1, -1)],
        [(21, 7), (24, 2), (-1, -1)],
        [(21, 7), (24, 2), (31, 8)],
        [(21, 7), (24, 2), (31, 8)],
        [(21, 7), (24, 2), (31, 8)],
        [(21, 7), (24, 2), (31, 8)],
    ];

    /// <summary>Per level to reach (index 0 is +0 to +1): the chance in millionths, the Lapidary Stones and the zen.</summary>
    public static readonly (int Rate, int Stones, int Zen)[] Upgrades =
    [
        (600000, 1, 1000000),
        (600000, 2, 1500000),
        (600000, 2, 2000000),
        (600000, 2, 2500000),
        (600000, 3, 3000000),
        (600000, 3, 3500000),
        (600000, 4, 4000000),
        (800000, 4, 4500000),
        (800000, 4, 5000000),
        (800000, 5, 5500000),
        (800000, 5, 6000000),
        (800000, 5, 6500000),
        (800000, 5, 7000000),
        (800000, 5, 7500000),
        (800000, 5, 8000000),
    ];
}
