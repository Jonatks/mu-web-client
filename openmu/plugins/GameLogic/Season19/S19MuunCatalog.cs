// <copyright file="S19MuunCatalog.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

// Generado por ops/faseS/gen_muun.py: no se edita a mano.

namespace MUnique.OpenMU.GameLogic.Season19;

/// <summary>What a Muun option does to the character.</summary>
internal enum MuunEffect { Other, Defense, Critical, Excellent, SkillPower, Attack, MaxAttack }

/// <summary>The Season 19 Muuns (MuunList.xml) and their options (MuunOption.xml).</summary>
internal static class S19MuunCatalog
{
    /// <summary>Item number (group 15), rank, option index, whether it is the evolved form, the evolved item number (-1 none), days of life.</summary>
    public static readonly Dictionary<short, (byte Rank, short Option, bool Evolved, short EvolvesTo, byte Days)> Muuns = new()
    {
        [70] = (4, 42, false, 71, 30), // Pinocchio
        [71] = (4, 43, true, -1, 30), // Pinocchio (Evolved)
        [72] = (2, 38, false, 73, 30), // Geppetoo
        [73] = (2, 38, true, -1, 30), // Geppetoo (Evolved)
        [74] = (2, 25, false, 75, 30), // Blue Fairy
        [75] = (2, 25, true, -1, 30), // Blue Fairy (Evolved)
        [76] = (4, 40, false, 77, 30), // Daddy Bear
        [77] = (4, 41, true, -1, 30), // Daddy Bear (Evolved)
        [78] = (2, 57, false, 79, 30), // Baby Bear
        [79] = (2, 57, true, -1, 30), // Baby Bear (Evolved)
        [80] = (2, 28, false, 81, 30), // Mommy Bear
        [81] = (2, 28, true, -1, 30), // Mommy Bear (Evolved)
        [82] = (4, 42, false, 83, 30), // Indio
        [83] = (4, 43, true, -1, 30), // Indio (Evolved)
        [84] = (2, 38, false, 85, 30), // Treasure
        [85] = (2, 38, true, -1, 30), // Treasure (Evolved)
        [86] = (2, 28, false, 87, 30), // Treasure Hunter
        [87] = (2, 28, true, -1, 30), // Treasure Hunter (Evolved)
        [88] = (4, 40, false, 89, 30), // Tree Elf
        [89] = (4, 41, true, -1, 30), // Tree Elf (Evolved)
        [90] = (2, 23, false, 91, 30), // Grass Fairy
        [91] = (2, 23, true, -1, 30), // Grass Fairy (Evolved)
        [92] = (2, 54, false, 93, 30), // Leaf Mage
        [93] = (2, 54, true, -1, 30), // Leaf Mage (Evolved)
        [94] = (4, 50, false, 95, 30), // Samba Girl
        [95] = (4, 51, true, -1, 30), // Samba Girl (Evolved)
        [96] = (2, 48, false, 97, 30), // Rio
        [97] = (2, 48, true, -1, 30), // Rio (Evolved)
        [98] = (2, 54, false, 99, 30), // Bateria
        [99] = (2, 54, true, -1, 30), // Bateria (Evolved)
        [134] = (3, 61, false, -1, 30), // Reporter
        [135] = (4, 41, false, -1, 30), // Dragon Knight
        [136] = (4, 40, false, 137, 30), // Tiger
        [137] = (4, 41, true, -1, 30), // Tiger(Evolved)
        [138] = (4, 42, false, 139, 30), // Libra
        [139] = (4, 43, true, -1, 30), // Libra (Evolved)
        [140] = (4, 50, false, 141, 30), // Scorpio
        [141] = (4, 51, true, -1, 30), // Scorpio (Evolved)
        [142] = (4, 42, false, 143, 30), // Astro Rabbit
        [143] = (4, 43, true, -1, 30), // Astro Rabbit (Evolved)
        [144] = (3, 68, false, -1, 30), // Dotto
        [145] = (4, 40, false, 100, 30), // Chef Chicken
        [100] = (4, 41, true, -1, 30), // Chef Chicken (Evolved)
        [146] = (2, 38, false, 147, 30), // Chicky
        [147] = (2, 38, true, -1, 30), // Chicky (Evolved)
        [148] = (2, 25, false, 149, 30), // Angry Rooster
        [149] = (2, 25, true, -1, 30), // Angry Rooster (Evolved)
        [150] = (4, 50, false, 151, 30), // Lion Mask
        [151] = (4, 51, true, -1, 30), // Lion Mask (Evolved)
        [152] = (4, 40, false, 153, 30), // Knight Instructor
        [153] = (4, 41, true, -1, 30), // Knight Instructor (Evolved)
        [154] = (4, 42, false, 155, 30), // Black Leopard
        [155] = (4, 43, true, -1, 30), // Black Leopard (Evolved)
        [156] = (4, 40, false, 157, 30), // Toy Robot
        [157] = (4, 41, true, -1, 30), // Toy Robot (Evolved)
        [158] = (4, 50, false, 159, 30), // Adventurous Cat
        [159] = (4, 51, true, -1, 30), // Adventurous Cat (Evolved)
        [160] = (4, 40, false, 161, 30), // Dike
        [161] = (4, 41, true, -1, 30), // Dike (Evolved)
        [162] = (4, 50, false, 163, 30), // Raincoat Girl
        [163] = (4, 51, true, -1, 30), // Raincoat Girl (Evolved)
        [164] = (4, 42, false, 165, 30), // Scarecrow
        [165] = (4, 43, true, -1, 30), // Scarecrow (Evolved)
        [166] = (4, 40, false, 167, 30), // Zombie Knight
        [167] = (4, 41, true, -1, 30), // Zombie Knight (Evolved)
        [168] = (4, 50, false, 169, 30), // Mr. Fisherman
        [169] = (4, 51, true, -1, 30), // Mr. Fisherman (Evolved)
        [170] = (4, 42, false, 171, 30), // Snowflake Fairy
        [171] = (4, 43, true, -1, 30), // Snowflake Fairy (Evolved)
        [172] = (4, 69, false, -1, 30), // Prince
        [173] = (4, 72, false, -1, 30), // King Reksmilon
        [174] = (4, 50, false, 175, 30), // Haughty Poodle
        [175] = (4, 51, true, -1, 30), // Haughty Poodle (Evolved)
        [176] = (2, 23, false, 177, 30), // Excited Beagle
        [177] = (2, 23, true, -1, 30), // Excited Beagle (Evolved)
        [178] = (2, 39, false, 179, 30), // Angry Bulldog
        [179] = (2, 39, true, -1, 30), // Angry Bulldog (Evolved)
        [180] = (4, 40, false, 181, 30), // Skiing Tiger
        [181] = (4, 41, true, -1, 30), // Skiing Tiger (Evolved)
        [182] = (2, 70, false, 183, 30), // Figure Skating Queen
        [183] = (2, 70, true, -1, 30), // Figure Skating Queen (Evolved)
        [184] = (2, 25, false, 185, 30), // Hockey Bear
        [185] = (2, 25, true, -1, 30), // Hockey Bear (Evolved)
        [186] = (4, 42, false, 187, 30), // Pilot
        [187] = (4, 43, true, -1, 30), // Pilot (Evolved)
        [188] = (4, 50, false, 189, 30), // Super Panda
        [189] = (4, 51, true, -1, 30), // Super Panda (Evolved)
        [190] = (4, 42, false, 191, 30), // Belly Dancer
        [191] = (4, 43, true, -1, 30), // Belly Dancer (Evolved)
        [192] = (4, 40, false, 193, 30), // Captain
        [193] = (4, 41, true, -1, 30), // Captain (Evolved)
        [194] = (2, 71, false, 195, 30), // Goalkeeper
        [195] = (2, 71, true, -1, 30), // Goalkeeper (Evolved)
        [196] = (2, 25, false, 197, 30), // Referee
        [197] = (2, 25, true, -1, 30), // Referee (Evolved)
        [198] = (4, 50, false, 199, 30), // Hooded T-rex
        [199] = (4, 51, true, -1, 30), // Hooded T-rex (Evolved)
        [200] = (4, 42, false, 201, 30), // Seaside Beauty
        [201] = (4, 43, true, -1, 30), // Seaside Beauty (Evolved)
        [202] = (4, 50, false, 203, 30), // Marble Magician
        [203] = (4, 51, true, -1, 30), // Marble Magician (Evolved)
        [204] = (4, 40, false, 205, 30), // King of Hangeul
        [205] = (4, 41, true, -1, 30), // King of Hangeul (Evolved)
        [206] = (4, 50, false, 207, 30), // Apple Magician
        [207] = (4, 51, true, -1, 30), // Apple Magician (Evolved)
        [208] = (4, 42, false, 209, 30), // Fish-shaped Bun
        [209] = (4, 43, true, -1, 30), // Fish-shaped Bun (Evolved)
        [210] = (4, 69, false, -1, 30), // Great Elf Kara
        [211] = (4, 72, false, -1, 30), // Great Mage Etramu
        [212] = (4, 43, false, -1, 30), // Bell
        [213] = (4, 50, false, 214, 30), // Lafa
        [214] = (4, 51, true, -1, 30), // Lafa (Evolved)
        [215] = (4, 40, false, 216, 30), // Nix
        [216] = (4, 41, true, -1, 30), // Nix (Evolved)
        [217] = (4, 50, false, 218, 30), // Selupan
        [218] = (4, 51, true, -1, 30), // Selupan (Evolved)
        [219] = (4, 42, false, 220, 30), // Medusa
        [220] = (4, 43, true, -1, 30), // Medusa (Evolved)
        [221] = (4, 50, false, 222, 30), // Balrog
        [222] = (4, 51, true, -1, 30), // Balrog (Evolved)
        [223] = (4, 40, false, 224, 30), // Hell Maine
        [224] = (4, 41, true, -1, 30), // Hell Maine (Evolved)
        [225] = (4, 50, false, 226, 30), // Kundun
        [226] = (4, 51, true, -1, 30), // Kundun (Evolved)
        [227] = (4, 42, false, 228, 30), // Hydra
        [228] = (4, 43, true, -1, 30), // Hydra (Evolved)
        [229] = (4, 50, false, 230, 30), // Lord Silvester
        [230] = (4, 51, true, -1, 30), // Lord Silvester(Evolved)
        [231] = (4, 40, false, 232, 30), // Nightmare
        [232] = (4, 41, true, -1, 30), // Nightmare (Evolved)
        [233] = (4, 42, false, 234, 30), // Phoenix Of Darknes
        [234] = (4, 43, true, -1, 30), // Phoenix Of Darknes (Evolved)
        [235] = (4, 50, false, 236, 30), // Kairuku
        [236] = (4, 51, true, -1, 30), // Kairuku (Evolved)
        [237] = (4, 51, false, -1, 30), // Legendary Dark Wizard
        [238] = (4, 41, false, -1, 30), // Guardian Elf
        [239] = (3, 73, false, 240, 30), // Deathmodus
        [240] = (3, 73, true, -1, 30), // Deathmodus(Evolved)
        [241] = (4, 69, false, -1, 30), // Fairy Queen Runedil
        [242] = (4, 72, false, -1, 30), // Karein
        [243] = (4, 50, false, 244, 30), // Mouse in Boots
        [244] = (4, 51, true, -1, 30), // Mouse in Boots(Evolved)
        [245] = (4, 50, false, 246, 30), // Dolled Up Rhea
        [246] = (4, 51, true, -1, 30), // Dolled Up Rhea(Evolved)
        [247] = (4, 50, false, 248, 30), // Shadow Phantom
        [248] = (4, 51, true, -1, 30), // Shadow Phantom(Evolved)
        [249] = (4, 50, false, 250, 30), // Storage Guardian
        [250] = (4, 51, true, -1, 30), // Storage Guardian(Evolved)
        [251] = (4, 50, false, 252, 30), // Elf Lala
        [252] = (4, 51, true, -1, 30), // Elf Lala(Evolved)
        [253] = (4, 69, false, -1, 30), // Purification Elpis
        [254] = (4, 72, false, -1, 30), // Magic Gladiator Muren Rexmilon
        [255] = (4, 50, false, 256, 30), // King Huma
        [256] = (4, 51, true, -1, 30), // King Huma (Evolved)
        [257] = (4, 50, false, 258, 30), // Dandelion Fairy
        [258] = (4, 51, true, -1, 30), // Dandelion Fairy (Evolved)
        [259] = (4, 50, false, 260, 30), // Sea Lifeguard
        [260] = (4, 51, true, -1, 30), // Sea Lifeguard (Evolved)
        [261] = (4, 50, false, 262, 30), // Chestnut Fairy
        [262] = (4, 51, true, -1, 30), // Chestnut Fairy (Evolved)
        [263] = (4, 40, false, 264, 30), // Snowboarder
        [264] = (4, 41, true, -1, 30), // Snowboarder (Evolved)
        [265] = (4, 50, false, -1, 30), // Emphasizer
        [266] = (4, 50, false, -1, 30), // Gargoyle
        [267] = (4, 69, false, -1, 30), // Lemuria &amp; Kundun
        [268] = (4, 69, false, -1, 30), // Panda Tao
        [269] = (4, 72, false, -1, 30), // Elemental Elf
        [270] = (4, 69, false, -1, 30), // Illusion Knight Jacquard
        [271] = (4, 72, false, -1, 30), // Rage Fighter
        [272] = (4, 69, false, -1, 30), // Grow Lancer
        [273] = (4, 72, false, -1, 30), // Dark Lord
        [274] = (4, 69, false, -1, 30), // Alchemist
        [275] = (3, 0, false, 276, 30), // Luki
        [276] = (3, 0, true, -1, 30), // Luki (Evolved)
        [277] = (3, 9, false, 278, 30), // Tony
        [278] = (3, 9, true, -1, 30), // Tony (Evolved)
        [279] = (2, 71, false, 280, 30), // Nymph
        [280] = (2, 71, true, -1, 30), // Nymph (Evolved)
        [281] = (1, 2, false, 282, 30), // Safi
        [282] = (1, 2, true, -1, 30), // Safi (Evolved)
        [283] = (4, 3, false, 284, 30), // William
        [284] = (4, 3, true, -1, 30), // William (Evolved)
        [285] = (2, 4, false, 286, 30), // Paul
        [286] = (2, 4, true, -1, 30), // Paul (Evolved)
        [287] = (2, 5, false, 288, 30), // Chiron
        [288] = (2, 5, true, -1, 30), // Chiron (Evolved)
        [289] = (4, 14, false, 290, 30), // Wooparoo
        [290] = (4, 14, true, -1, 30), // Wooparoo (Evolved)
        [291] = (3, 11, false, 292, 30), // Tibetton
        [292] = (3, 11, true, -1, 30), // Tibetton (Evolved)
        [293] = (4, 6, false, 294, 30), // Witch
        [294] = (4, 6, true, -1, 30), // Witch (Evolved)
        [295] = (2, 7, false, 296, 30), // Skull
        [296] = (2, 7, true, -1, 30), // Skull (Evolved)
        [297] = (2, 8, false, 298, 30), // Pumpi
        [298] = (2, 8, true, -1, 30), // Pumpi (Evolved)
        [299] = (4, 10, false, 300, 30), // Savath
        [300] = (4, 10, true, -1, 30), // Savath (Evolved)
        [301] = (2, 54, false, 302, 30), // Lycan
        [302] = (2, 54, true, -1, 30), // Lycan (Evolved)
        [303] = (2, 12, false, 304, 30), // Toby
        [304] = (2, 12, true, -1, 30), // Toby (Evolved)
        [305] = (2, 15, false, 306, 30), // Seiren
        [306] = (2, 15, true, -1, 30), // Seiren (Evolved)
        [307] = (2, 39, false, 308, 30), // Behemoth
        [308] = (2, 39, true, -1, 30), // Behemoth (Evolved)
        [309] = (4, 40, false, 310, 30), // Loggle
        [310] = (4, 41, true, -1, 30), // Loggle (Evolved)
        [311] = (2, 23, false, 312, 30), // Mino
        [312] = (2, 23, true, -1, 30), // Mino (Evolved)
        [313] = (2, 25, false, 314, 30), // Hound
        [314] = (2, 25, true, -1, 30), // Hound (Evolved)
        [315] = (4, 42, false, 316, 30), // Trive
        [316] = (4, 43, true, -1, 30), // Trive (Evolved)
        [317] = (2, 19, false, 318, 30), // Vogan
        [318] = (2, 19, true, -1, 30), // Vogan (Evolved)
        [319] = (2, 25, false, 320, 30), // Cyclop
        [320] = (2, 25, true, -1, 30), // Cyclop (Evolved)
        [321] = (4, 50, false, 322, 30), // Bonf
        [322] = (4, 51, true, -1, 30), // Bonf (Evolved)
        [323] = (2, 21, false, 324, 30), // Hawk
        [324] = (2, 21, true, -1, 30), // Hawk (Evolved)
        [325] = (2, 22, false, 326, 30), // Muty
        [326] = (2, 22, true, -1, 30), // Muty (Evolved)
        [327] = (4, 26, false, 328, 30), // Mantis
        [328] = (4, 26, true, -1, 30), // Mantis (Evolved)
        [329] = (2, 27, false, 330, 30), // Scolpi
        [330] = (2, 27, true, -1, 30), // Scolpi (Evolved)
        [331] = (2, 28, false, 332, 30), // Chafer
        [332] = (2, 28, true, -1, 30), // Chafer (Evolved)
        [333] = (3, 29, false, 334, 30), // Shogun
        [334] = (3, 29, true, -1, 30), // Shogun (Evolved)
        [335] = (3, 30, false, 336, 30), // Ninja
        [336] = (3, 30, true, -1, 30), // Ninja (Evolved)
        [337] = (3, 31, false, 338, 30), // Samurai
        [338] = (3, 31, true, -1, 30), // Samurai (Evolved)
        [339] = (4, 32, false, 340, 30), // Cos Girl
        [340] = (4, 32, true, -1, 30), // Cos Girl (Evolved)
        [341] = (2, 33, false, 342, 30), // Cheer Girl
        [342] = (2, 33, true, -1, 30), // Cheer Girl (Evolved)
        [343] = (2, 28, false, 344, 30), // Sporty Girl
        [344] = (2, 28, true, -1, 30), // Sporty Girl (Evolved)
        [345] = (4, 40, false, 346, 30), // Bael
        [346] = (4, 41, true, -1, 30), // Bael (Evolved)
        [347] = (2, 35, false, 348, 30), // Gapp
        [348] = (2, 35, true, -1, 30), // Gapp (Evolved)
        [349] = (2, 25, false, 350, 30), // Taaf
        [350] = (2, 25, true, -1, 30), // Taaf (Evolved)
        [351] = (2, 28, false, 352, 30), // Frozen
        [352] = (2, 28, true, -1, 30), // Frozen (Evolved)
        [353] = (2, 36, false, 354, 30), // Lure
        [354] = (2, 36, true, -1, 30), // Lure (Evolved)
        [355] = (4, 42, false, 356, 30), // Fur Seal
        [356] = (4, 43, true, -1, 30), // Fur Seal (Evolved)
        [357] = (4, 50, false, 358, 30), // Lucky Rabbit
        [358] = (4, 51, true, -1, 30), // Lucky Rabbit (Evolved)
        [359] = (2, 37, false, 360, 30), // Mooncake Rabbit
        [360] = (2, 37, true, -1, 30), // Mooncake Rabbit (Evolved)
        [361] = (2, 28, false, 362, 30), // Mortar Rabbit
        [362] = (2, 28, true, -1, 30), // Mortar Rabbit (Evolved)
        [363] = (4, 40, false, 364, 30), // Tarius
        [364] = (4, 41, true, -1, 30), // Tarius (Evolved)
        [365] = (2, 38, false, 366, 30), // Reyner
        [366] = (2, 38, true, -1, 30), // Reyner (Evolved)
        [367] = (2, 39, false, 368, 30), // Alcamo
        [368] = (2, 39, true, -1, 30), // Alcamo (Evolved)
        [369] = (4, 42, false, 370, 30), // Gracchus
        [370] = (4, 43, true, -1, 30), // Gracchus (Evolved)
        [371] = (2, 44, false, 372, 30), // Kenturion
        [372] = (2, 44, true, -1, 30), // Kenturion (Evolved)
        [373] = (2, 34, false, 374, 30), // Rocka
        [374] = (2, 34, true, -1, 30), // Rocka (Evolved)
        [375] = (3, 45, false, 376, 30), // Repen
        [376] = (3, 45, true, -1, 30), // Repen (Evolved)
        [377] = (3, 46, false, 378, 30), // Pon
        [378] = (3, 46, true, -1, 30), // Pon (Evolved)
        [379] = (3, 47, false, 380, 30), // Griffs
        [380] = (3, 47, true, -1, 30), // Griffs (Evolved)
        [381] = (4, 40, false, 382, 30), // Polar Bear
        [382] = (4, 41, true, -1, 30), // Polar Bear (Evolved)
        [383] = (2, 48, false, 384, 30), // Present
        [384] = (2, 48, true, -1, 30), // Present (Evolved)
        [385] = (2, 25, false, 386, 30), // Rocking Horse
        [386] = (2, 25, true, -1, 30), // Rocking Horse (Evolved)
        [387] = (4, 50, false, 388, 30), // Orris
        [388] = (4, 51, true, -1, 30), // Orris (Evolved)
        [389] = (2, 49, false, 390, 30), // Leicester
        [390] = (2, 49, true, -1, 30), // Leicester (Evolved)
        [391] = (2, 39, false, 392, 30), // Merino
        [392] = (2, 39, true, -1, 30), // Merino (Evolved)
        [393] = (4, 40, false, 394, 30), // Splinter
        [394] = (4, 41, true, -1, 30), // Splinter (Evolved)
        [395] = (2, 52, false, 396, 30), // Mutation
        [396] = (2, 52, true, -1, 30), // Mutation (Evolved)
        [397] = (2, 28, false, 398, 30), // Fighter
        [398] = (2, 28, true, -1, 30), // Fighter (Evolved)
        [399] = (4, 50, false, 400, 30), // Heywood
        [400] = (4, 51, true, -1, 30), // Heywood (Evolved)
        [401] = (2, 53, false, 402, 30), // Branch
        [402] = (2, 53, true, -1, 30), // Branch (Evolved)
        [403] = (2, 54, false, 404, 30), // Hook
        [404] = (2, 54, true, -1, 30), // Hook (Evolved)
        [405] = (4, 50, false, 406, 30), // Carnifle
        [406] = (4, 51, true, -1, 30), // Carnifle (Evolved)
        [407] = (2, 55, false, 408, 30), // Mandora
        [408] = (2, 55, true, -1, 30), // Mandora (Evolved)
        [409] = (2, 25, false, 410, 30), // Treat
        [410] = (2, 25, true, -1, 30), // Treat (Evolved)
        [411] = (4, 42, false, 412, 30), // Rose Spirit
        [412] = (4, 43, true, -1, 30), // Rose Spirit (Evolved)
        [413] = (2, 57, false, 414, 30), // Freesia Spirit
        [414] = (2, 57, true, -1, 30), // Freesia Spirit (Evolved)
        [415] = (2, 39, false, 416, 30), // Cherry Blossom Spirit
        [416] = (2, 39, true, -1, 30), // Cherry Blossom Spirit (Evolved)
        [417] = (4, 40, false, 418, 30), // Gigantes
        [418] = (4, 41, true, -1, 30), // Gigantes (Evolved)
        [419] = (2, 48, false, 420, 30), // Mammoth
        [420] = (2, 48, true, -1, 30), // Mammoth (Evolved)
        [421] = (2, 25, false, 422, 30), // Walker
        [422] = (2, 25, true, -1, 30), // Walker (Evolved)
        [423] = (4, 42, false, 424, 30), // Surfing Girl
        [424] = (4, 43, true, -1, 30), // Surfing Girl (Evolved)
        [425] = (2, 44, false, 426, 30), // Swim Tube Girl
        [426] = (2, 44, true, -1, 30), // Swim Tube Girl (Evolved)
        [427] = (2, 34, false, 428, 30), // Snorkeling Girl
        [428] = (2, 34, true, -1, 30), // Snorkeling Girl (Evolved)
        [429] = (4, 50, false, 430, 30), // Commander
        [430] = (4, 51, true, -1, 30), // Commander (Evolved)
        [431] = (2, 36, false, 432, 30), // Lance Soldier
        [432] = (2, 36, true, -1, 30), // Lance Soldier (Evolved)
        [433] = (2, 28, false, 434, 30), // Bow Soldier
        [434] = (2, 28, true, -1, 30), // Bow Soldier (Evolved)
        [435] = (4, 42, false, 436, 30), // Hammer
        [436] = (4, 43, true, -1, 30), // Hammer (Evolved)
        [437] = (2, 23, false, 438, 30), // Ripieo
        [438] = (2, 23, true, -1, 30), // Ripieo (Evolved)
        [439] = (2, 25, false, 440, 30), // Axer
        [440] = (2, 25, true, -1, 30), // Axer (Evolved)
        [441] = (4, 50, false, 442, 30), // Pumpkin Girl
        [442] = (4, 51, true, -1, 30), // Pumpkin Girl (Evolved)
        [443] = (2, 7, false, 444, 30), // Ghost
        [444] = (2, 7, true, -1, 30), // Ghost (Evolved)
        [445] = (2, 54, false, 446, 30), // Mummy Boy
        [446] = (2, 54, true, -1, 30), // Mummy Boy (Evolved)
        [447] = (4, 50, false, 448, 30), // Chrysanthemum
        [448] = (4, 51, true, -1, 30), // Chrysanthemum (Evolved)
        [449] = (2, 23, false, 450, 30), // Maple
        [450] = (2, 23, true, -1, 30), // Maple (Evolved)
        [451] = (2, 39, false, 452, 30), // Ginkgo
        [452] = (2, 39, true, -1, 30), // Ginkgo (Evolved)
        [453] = (2, 7, false, -1, 30), // Ghost (Evolved)
        [454] = (2, 54, false, -1, 30), // Mummy Boy (Evolved)
        [455] = (4, 56, false, -1, 30), // [PC Cafe] Aries
        [456] = (4, 42, false, 457, 30), // Toy Soldier
        [457] = (4, 43, true, -1, 30), // Toy Soldier (Evolved)
        [458] = (2, 59, false, 459, 30), // Christmas Tree
        [459] = (2, 59, true, -1, 30), // Christmas Tree (Evolved)
        [460] = (2, 54, false, 461, 30), // Snowman
        [461] = (2, 54, true, -1, 30), // Snowman (Evolved)
        [462] = (4, 50, false, 463, 30), // Busker Monkey
        [463] = (4, 51, true, -1, 30), // Busker Monkey (Evolved)
        [464] = (2, 38, false, 465, 30), // DJ Monkey
        [465] = (2, 38, true, -1, 30), // DJ Monkey (Evolved)
        [466] = (2, 25, false, 467, 30), // Space Monkey
        [467] = (2, 25, true, -1, 30), // Space Monkey (Evolved)
        [468] = (4, 40, false, 469, 30), // Little Cupid
        [469] = (4, 41, true, -1, 30), // Little Cupid (Evolved)
        [470] = (2, 49, false, 471, 30), // Chocolate Cookie
        [471] = (2, 49, true, -1, 30), // Chocolate Cookie (Evolved)
        [472] = (2, 34, false, 473, 30), // Heart Girl
        [473] = (2, 34, true, -1, 30), // Heart Girl (Evolved)
        [474] = (4, 50, false, 475, 30), // Candy Girl
        [475] = (4, 51, true, -1, 30), // Candy Girl (Evolved)
        [476] = (2, 57, false, 477, 30), // Lollipop Mama
        [477] = (2, 57, true, -1, 30), // Lollipop Mama (Evolved)
        [478] = (2, 28, false, 479, 30), // Sweet Muscle Man
        [479] = (2, 28, true, -1, 30), // Sweet Muscle Man (Evolved)
        [480] = (4, 100, false, 481, 30), // Lion Mask
        [481] = (4, 101, true, -1, 30), // Lion Mask (Evolved)
        [482] = (4, 104, false, 483, 30), // Bael
        [483] = (4, 105, true, -1, 30), // Bael (Evolved)
        [484] = (4, 102, false, 485, 30), // Snowflake Fairy
        [485] = (4, 103, true, -1, 30), // Snowflake Fairy (Evolved)
    };

    /// <summary>Per option: index, effect, values of the levels 1 to 5 and of the evolved Muun, days of the week (bits: Sunday 64 ... Saturday 1; -1 every day), hours (-1 any), levels, master levels, play time.</summary>
    public static readonly (short Index, MuunEffect Effect, short[] Values, short Days, sbyte From, sbyte To, short MinLevel, short MaxLevel, short MinMaster, short MaxMaster, short PlayTime)[] Options =
    [
        (0, MuunEffect.Defense, [22, 26, 30, 34, 0, 38], -1, 18, 24, -1, -1, -1, -1, -1),
        (2, MuunEffect.Critical, [2, 4, 0, 0, 0, 6], -1, -1, -1, 1, 200, -1, -1, -1),
        (3, MuunEffect.Attack, [14, 16, 18, 20, 22, 24], 71, -1, -1, -1, -1, -1, -1, -1),
        (4, MuunEffect.Excellent, [4, 6, 8, 0, 0, 10], -1, 1, 12, -1, -1, -1, -1, -1),
        (5, MuunEffect.Excellent, [2, 4, 6, 0, 0, 8], -1, 13, 24, -1, -1, -1, -1, -1),
        (6, MuunEffect.MaxAttack, [14, 16, 18, 20, 22, 24], 71, -1, -1, -1, -1, -1, -1, -1),
        (7, MuunEffect.Critical, [2, 4, 6, 0, 0, 8], -1, -1, -1, 201, -1, -1, -1, -1),
        (8, MuunEffect.Critical, [2, 4, 6, 0, 0, 8], -1, -1, -1, 1, 200, -1, -1, -1),
        (9, MuunEffect.Excellent, [9, 12, 15, 18, 0, 21], 56, -1, -1, -1, -1, -1, -1, -1),
        (10, MuunEffect.Excellent, [23, 26, 29, 32, 35, 38], 71, -1, -1, -1, -1, -1, -1, -1),
        (11, MuunEffect.Attack, [6, 8, 10, 12, 0, 14], -1, 13, 24, -1, -1, -1, -1, -1),
        (12, MuunEffect.Defense, [2, 6, 10, 0, 0, 14], -1, -1, -1, 1, 200, -1, -1, -1),
        (14, MuunEffect.Attack, [14, 16, 18, 20, 22, 24], 71, -1, -1, -1, -1, -1, -1, -1),
        (15, MuunEffect.MaxAttack, [2, 4, 6, 0, 0, 8], -1, -1, -1, 1, 300, -1, -1, -1),
        (19, MuunEffect.Attack, [2, 4, 6, 0, 0, 8], 56, -1, -1, -1, -1, -1, -1, -1),
        (21, MuunEffect.SkillPower, [2, 4, 6, 0, 0, 8], 56, -1, -1, -1, -1, -1, -1, -1),
        (22, MuunEffect.Other, [4, 6, 8, 0, 0, 10], -1, 13, 24, -1, -1, -1, -1, -1),
        (23, MuunEffect.Excellent, [2, 4, 6, 0, 0, 8], 60, -1, -1, -1, -1, -1, -1, -1),
        (25, MuunEffect.Other, [4, 6, 8, 0, 0, 10], -1, -1, -1, 201, -1, -1, -1, -1),
        (26, MuunEffect.MaxAttack, [14, 16, 18, 20, 22, 24], 79, -1, -1, -1, -1, -1, -1, -1),
        (27, MuunEffect.MaxAttack, [2, 4, 6, 0, 0, 8], -1, 13, 24, -1, -1, -1, -1, -1),
        (28, MuunEffect.Other, [4, 6, 8, 0, 0, 10], 60, -1, -1, -1, -1, -1, -1, -1),
        (29, MuunEffect.Attack, [14, 16, 18, 20, 0, 22], 60, -1, -1, -1, -1, -1, -1, -1),
        (30, MuunEffect.SkillPower, [9, 11, 13, 15, 0, 17], 71, -1, -1, -1, -1, -1, -1, -1),
        (31, MuunEffect.Excellent, [23, 26, 29, 32, 0, 35], -1, 13, 24, -1, -1, -1, -1, -1),
        (32, MuunEffect.SkillPower, [9, 11, 13, 15, 17, 19], 79, -1, -1, -1, -1, -1, -1, -1),
        (33, MuunEffect.Attack, [2, 4, 6, 0, 0, 8], -1, -1, -1, 201, -1, -1, -1, -1),
        (34, MuunEffect.Other, [4, 6, 8, 0, 0, 10], -1, 13, 24, -1, -1, -1, -1, -1),
        (35, MuunEffect.Critical, [2, 4, 6, 0, 0, 8], 60, -1, -1, -1, -1, -1, -1, -1),
        (36, MuunEffect.SkillPower, [2, 4, 6, 0, 0, 8], -1, 13, 24, -1, -1, -1, -1, -1),
        (37, MuunEffect.Other, [2, 4, 6, 0, 0, 8], -1, -1, -1, -1, -1, -1, -1, 300),
        (38, MuunEffect.Other, [1, 2, 3, 0, 0, 4], -1, 13, 24, -1, -1, -1, -1, -1),
        (39, MuunEffect.Other, [4, 6, 8, 0, 0, 10], -1, -1, -1, -1, -1, -1, -1, 300),
        (40, MuunEffect.Attack, [14, 16, 18, 20, 22, 24], 79, -1, -1, -1, -1, -1, -1, -1),
        (41, MuunEffect.Attack, [14, 16, 18, 20, 22, 24], 79, -1, -1, -1, -1, -1, -1, -1),
        (42, MuunEffect.MaxAttack, [14, 16, 18, 20, 22, 24], 79, -1, -1, -1, -1, -1, -1, -1),
        (43, MuunEffect.MaxAttack, [14, 16, 18, 20, 22, 24], 79, -1, -1, -1, -1, -1, -1, -1),
        (44, MuunEffect.Defense, [2, 6, 10, 0, 0, 14], 60, -1, -1, -1, -1, -1, -1, -1),
        (45, MuunEffect.Other, [6, 8, 10, 12, 0, 14], -1, 13, 24, -1, -1, -1, -1, -1),
        (46, MuunEffect.Other, [3, 5, 7, 9, 0, 11], -1, 13, 24, -1, -1, -1, -1, -1),
        (47, MuunEffect.Attack, [6, 8, 10, 12, 0, 14], -1, 13, 24, -1, -1, -1, -1, -1),
        (48, MuunEffect.Attack, [2, 4, 6, 0, 0, 8], 60, -1, -1, -1, -1, -1, -1, -1),
        (49, MuunEffect.Excellent, [2, 4, 6, 0, 0, 8], -1, -1, -1, 201, -1, -1, -1, -1),
        (50, MuunEffect.SkillPower, [9, 11, 13, 15, 17, 19], 79, -1, -1, -1, -1, -1, -1, -1),
        (51, MuunEffect.SkillPower, [9, 11, 13, 15, 17, 19], 79, -1, -1, -1, -1, -1, -1, -1),
        (52, MuunEffect.MaxAttack, [2, 4, 6, 0, 0, 8], -1, 13, 24, -1, -1, -1, -1, -1),
        (53, MuunEffect.SkillPower, [2, 4, 6, 0, 0, 8], -1, -1, -1, 201, -1, -1, -1, -1),
        (54, MuunEffect.Other, [4, 6, 8, 0, 0, 10], -1, 13, 24, -1, -1, -1, -1, -1),
        (55, MuunEffect.Other, [1, 2, 3, 0, 0, 4], 60, -1, -1, -1, -1, -1, -1, -1),
        (56, MuunEffect.SkillPower, [0, 0, 0, 0, 0, 0], 127, -1, -1, -1, -1, -1, -1, -1),
        (57, MuunEffect.Critical, [2, 4, 6, 0, 0, 8], -1, 13, 24, -1, -1, -1, -1, -1),
        (59, MuunEffect.Defense, [2, 6, 10, 0, 0, 14], 71, -1, -1, -1, -1, -1, -1, -1),
        (60, MuunEffect.SkillPower, [9, 11, 13, 15, 17, 19], 127, -1, -1, -1, -1, -1, -1, -1),
        (61, MuunEffect.Defense, [2, 6, 10, 0, 0, 14], -1, 13, 24, -1, -1, -1, -1, -1),
        (68, MuunEffect.Attack, [3, 5, 7, 9, 0, 12], 127, -1, -1, -1, -1, -1, -1, -1),
        (69, MuunEffect.SkillPower, [15, 15, 15, 15, 15, 15], 127, -1, -1, -1, -1, -1, -1, -1),
        (70, MuunEffect.SkillPower, [2, 4, 6, 0, 0, 8], 60, -1, -1, -1, -1, -1, -1, -1),
        (71, MuunEffect.Defense, [2, 6, 10, 0, 0, 14], 60, -1, -1, -1, -1, -1, -1, -1),
        (72, MuunEffect.Other, [10, 10, 10, 10, 10, 10], 127, -1, -1, -1, -1, -1, -1, -1),
        (73, MuunEffect.Other, [25, 27, 29, 31, 0, 40], 127, -1, -1, -1, -1, -1, -1, -1),
        (100, MuunEffect.SkillPower, [9, 11, 13, 15, 17, 19], 79, -1, -1, 1, 400, -1, -1, -1),
        (100, MuunEffect.SkillPower, [10, 12, 14, 16, 18, 20], 79, -1, -1, -1, -1, 1, 400, -1),
        (100, MuunEffect.SkillPower, [11, 13, 15, 17, 19, 21], 79, -1, -1, -1, -1, 401, -1, -1),
        (101, MuunEffect.SkillPower, [9, 11, 13, 15, 17, 19], 127, -1, -1, 1, 400, -1, -1, -1),
        (101, MuunEffect.SkillPower, [10, 12, 14, 16, 18, 20], 127, -1, -1, -1, -1, 1, 400, -1),
        (101, MuunEffect.SkillPower, [11, 13, 15, 17, 19, 21], 127, -1, -1, -1, -1, 401, -1, -1),
        (102, MuunEffect.MaxAttack, [14, 16, 18, 20, 22, 24], 79, -1, -1, 1, 400, -1, -1, -1),
        (102, MuunEffect.MaxAttack, [15, 17, 19, 21, 23, 25], 79, -1, -1, -1, -1, 1, 400, -1),
        (102, MuunEffect.MaxAttack, [16, 18, 20, 22, 24, 26], 79, -1, -1, -1, -1, 401, -1, -1),
        (103, MuunEffect.MaxAttack, [14, 16, 18, 20, 22, 24], 127, -1, -1, 1, 400, -1, -1, -1),
        (103, MuunEffect.MaxAttack, [15, 17, 19, 21, 23, 25], 127, -1, -1, -1, -1, 1, 400, -1),
        (103, MuunEffect.MaxAttack, [16, 18, 20, 22, 24, 26], 127, -1, -1, -1, -1, 401, -1, -1),
        (104, MuunEffect.Attack, [14, 16, 18, 20, 22, 24], 79, -1, -1, 1, 400, -1, -1, -1),
        (104, MuunEffect.Attack, [15, 17, 19, 21, 23, 25], 79, -1, -1, -1, -1, 1, 400, -1),
        (104, MuunEffect.Attack, [16, 18, 20, 22, 24, 26], 79, -1, -1, -1, -1, 401, -1, -1),
        (105, MuunEffect.Attack, [14, 16, 18, 20, 22, 24], 127, -1, -1, 1, 400, -1, -1, -1),
        (105, MuunEffect.Attack, [15, 17, 19, 21, 23, 25], 127, -1, -1, -1, -1, 1, 400, -1),
        (105, MuunEffect.Attack, [16, 18, 20, 22, 24, 26], 127, -1, -1, -1, -1, 401, -1, -1),
    ];
}
