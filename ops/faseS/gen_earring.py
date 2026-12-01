# Fase S13: el catalogo de los pendientes del S19 (Item/Earring/*.xml, FormulaData.xml tipo 9 e ItemList.xml) como codigo C# del plugin
# (Season19/S19EarringCatalog.cs).
#   python3 ops/faseS/gen_earring.py <Data del servidor S19> <S19EarringCatalog.cs>
# Los objetos (12/449 a 463 y la Piedra Lapidaria 13/510) los crea gen_items_s19.py con --equipo. Las formulas del tipo 9 llevan el nivel
# del pendiente; a cada pendiente de la fila izquierda le toca el trio (ataque, excelente/critico, dano de conjunto) de su nivel de
# pendiente: los valores a +0 (38 y 65 del 2.o, 92 y 155 del 5.o) coinciden con los de la guia oficial de Webzen.
import json, os, re, sys

DATA, OUT = sys.argv[1:3]
REMAP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 's19_remap.json')))
rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))

items = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemList.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a); items[(int(cat), int(v['Index']))] = v

earrings = [attrs(a) for a in re.findall(r'<Item ([^>]+)/>', rd('Item/Earring/ItemEarring.xml'))]
opt_text = rd('Item/Earring/ItemEarringOption.xml')
values = {}
for t, body in re.findall(r'<OptionValue Type="(\d+)">(.*?)</OptionValue>', opt_text, re.S):
    values[int(t)] = {int(g): int(v) for g, v in re.findall(r'<Data Group="(\d+)" Value="(\d+)"', body)}
bonus = {int(v['Link1']): v for v in map(attrs, re.findall(r'<Data ([^>]+)/>', rd('Item/Earring/ItemEarringBonus.xml')))}
upgrades = [attrs(a) for a in re.findall(r'<Data ([^>]+)/>', rd('Item/Earring/ItemEarringUpgrade.xml'))]

# Combinacion (Mix/MasteryItemMix.xml): el pendiente +11 a +15 pasa al del nivel siguiente con un molde y joyas
mix_text = rd('Mix/MasteryItemMix.xml')
mats = {int(v['ID']): v for v in map(attrs, re.findall(r'<Material ([^>]+)/>', mix_text))}
combos, rates, jewels = {}, {}, None
for a in re.findall(r'<Mix ([^>]+)/?>', mix_text):
    v = attrs(a)
    if v.get('Cat') != '12' or not 449 <= int(v['Index']) <= 463 or mats[int(v['MaterialID1'])]['Type'] != '3':
        continue
    src = mats[int(v['MaterialID1'])]; mold = mats[int(v['MaterialID2'])]
    key = f"{mold['Cat']}/{mold['Index']}"
    mg, mn = (15, REMAP[key]) if key in REMAP else (int(mold['Cat']), int(mold['Index']))
    assert mg <= 15 and mn <= 511 and src['MaxLevel'] == '15' and v.get('UpgradeOptMaxCnt') == '3'
    num = int(src['Index'])
    assert combos.setdefault(num, (int(v['Index']), mg, mn)) == (int(v['Index']), mg, mn)
    assert rates.setdefault(int(src['MinLevel']), int(v['SuccessRate'])) == int(v['SuccessRate'])  # la receta de MinLevel vale para ese nivel
    mine = [(int(mats[int(v[f'MaterialID{i}'])]['Cat']), int(mats[int(v[f'MaterialID{i}'])]['Index']), max(int(mats[int(v[f'MaterialID{i}'])]['Durability']), int(v[f'MaterialCnt{i}']))) for i in range(3, 7)]
    assert jewels in (None, mine); jewels = mine
rate_by_level = [rates.get(l, 0) for l in range(16)]

# Formulas del tipo 9: (((%d*mul)+add)/div)
formulas = {}
for i, f in re.findall(r'<Data Type="9" ID="(\d+)" Formula="([^"]+)"', rd('FormulaData.xml')):
    m = re.fullmatch(r'\(\(\(%d\*(\d+)\)\+(\d+)\)/([\d.]+)\)', f)
    assert m, f
    formulas[int(i)] = (int(m[1]), int(m[2]), float(m[3]))
# nivel de pendiente -> (ataque, excelente y critico, dano de conjunto o -1)
MASTERY = {2: (0, 1, -1), 3: (2, 3, -1), 4: (4, 5, 6), 5: (7, 8, 9), 6: (10, 11, 12), 7: (13, 14, 15)}

cs = ['// <copyright file="S19EarringCatalog.cs" company="MUnique">', '// Licensed under the MIT License. See LICENSE file in the project root for full license information.', '// </copyright>',
      '', '// Generado por ops/faseS/gen_earring.py: no se edita a mano.', '', 'namespace MUnique.OpenMU.GameLogic.Season19;', '',
      '/// <summary>One earring of the Season 19 (12/449 to 12/463): its side (1 left, 2 right), its tier, the base attack, the level it asks for and its five random options.</summary>',
      '/// <param name="Side">1 left, 2 right.</param>', '/// <param name="Tier">The tier, 1 to 7 (the earring set bonus needs both sides of the same tier).</param>',
      '/// <param name="Min">The base minimum attack, wizardry and curse.</param>', '/// <param name="Max">The base maximum attack, wizardry and curse.</param>',
      '/// <param name="ReqLevel">The level plus master level the earring asks for.</param>', '/// <param name="Options">The option ids it can roll.</param>',
      '/// <param name="Kinds">The value table of each option.</param>', '/// <param name="Rates">The chance (percent) of having at least 1, 2, 3, 4 and 5 options.</param>',
      'public readonly record struct S19EarringInfo(byte Side, byte Tier, int Min, int Max, int ReqLevel, byte[] Options, byte[] Kinds, byte[] Rates);', '',
      '/// <summary>The earrings of the Season 19 (Item/Earring and FormulaData.xml type 9).</summary>', 'internal static class S19EarringCatalog', '{',
      '    /// <summary>Earring item number (group 12) to its data.</summary>', '    public static readonly Dictionary<short, S19EarringInfo> Earrings = new()', '    {']
for e in earrings:
    n = int(e['ItemIndex']); it = items[(12, n)]
    opts = [int(e[f'Option{i}']) for i in range(1, 6)]; kinds = [int(e[f'Value{i}']) for i in range(1, 6)]; rates = [int(e[f'Rate{i}']) for i in range(1, 6)]
    side = 1 if it['Slot'] == '238' else 2
    cs.append(f'        [{n}] = new({side}, {int(e["Link"])}, {it["MinDamage"]}, {it["MaxDamage"]}, {it["ReqLevel"]}, [{", ".join(map(str, opts))}], [{", ".join(map(str, kinds))}], [{", ".join(map(str, rates))}]), // {it["Name"]}')
cs += ['    };', '', '    /// <summary>Earring number to its combination: the number it becomes, the casting mold (group, number) and the most options it keeps.</summary>', '    public static readonly Dictionary<short, (short Next, byte MoldGroup, short MoldNumber)> Combos = new()', '    {']
for n in sorted(combos):
    cs.append(f'        [{n}] = ({combos[n][0]}, {combos[n][1]}, {combos[n][2]}),')
cs += ['    };', '', '    /// <summary>The chance (percent) of a combination by the level of the earring (0 when it is too low to combine).</summary>', '    public static readonly byte[] ComboRate = [' + ', '.join(map(str, rate_by_level)) + '];', '',
       '    /// <summary>The most options a combined earring gets.</summary>', '    public const int ComboMaxOptions = 3;', '', '    /// <summary>The jewels a combination takes besides the mold: group, number and how many.</summary>', '    public static readonly (byte Group, short Number, int Count)[] ComboJewels = [' + ', '.join(f'({g}, {n}, {c})' for g, n, c in jewels) + '];', '',
       '    /// <summary>The value of a value table (0 to 8) for a tier (1 to 7); 0 when the table has none.</summary>', '    public static readonly int[][] Values =', '    [']
for t in range(9):
    cs.append('        [0, ' + ', '.join(str(values.get(t, {}).get(g, 0)) for g in range(1, 8)) + '],')
cs += ['    ];', '', '    /// <summary>The mastery formulas ((level * Mul) + Add) / Div by id.</summary>', '    public static readonly (int Mul, int Add, double Div)[] Formulas =', '    [']
for i in range(max(formulas) + 1):
    m, a, d = formulas[i]; cs.append(f'        ({m}, {a}, {d}d),')
cs += ['    ];', '', '    /// <summary>The formula ids of the mastery options per tier (attack, excellent and critical, set damage; -1 none).</summary>', '    public static readonly int[][] Mastery =', '    [', '        [-1, -1, -1],']
for t in range(1, 8):
    cs.append('        [' + ', '.join(map(str, MASTERY.get(t, (-1, -1, -1)))) + '],')
cs += ['    ];', '', '    /// <summary>The set bonus per tier when both earrings are worn: three (option, value table) pairs, option -1 when none.</summary>', '    public static readonly (int Option, int Kind)[][] SetBonus =', '    [', '        [(-1, -1), (-1, -1), (-1, -1)],']
for t in range(1, 8):
    b = bonus[t]
    cs.append('        [' + ', '.join(f'({b[o]}, {b[v]})' for o, v in (('Option', 'Value'), ('Option2', 'Value2'), ('Option3', 'Value3'))) + '],')
cs += ['    ];', '', '    /// <summary>Per level to reach (index 0 is +0 to +1): the chance in millionths, the Lapidary Stones and the zen.</summary>', '    public static readonly (int Rate, int Stones, int Zen)[] Upgrades =', '    [']
for u in upgrades:
    assert u['Type1'] == '13' and u['Index1'] == '510' and u['Type2'] == '0'
    cs.append(f'        ({u["Rate"]}, {u["Count1"]}, {u["Zen"]}),')
cs += ['    ];', '}', '']
open(OUT, 'w').write('\n'.join(cs))
print(len(earrings), 'pendientes,', len(upgrades), 'mejoras')
