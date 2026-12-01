# Fase S16: las opciones por rango del errtel y el coste de Adniel del S19 (Item/Pentagram/PentagramJewelOption.xml,
# PentagramJewelUpgrade.xml y PentagramJewelRemove.xml) como codigo C# del plugin (Season19/S19ErrtelCatalog.cs).
#   python3 ops/faseS/gen_errtel.py <Data del servidor S19> <S19ErrtelCatalog.cs>
# Solo "Elemental Damage +N" y "Elemental Defense +N" (sin PvP, PvM ni contra un elemento) suman al ataque y a la defensa: el resto se guarda y se
# muestra, pero sin el combate elemental no hace nada. Las columnas MixRate1..5 y ElementRune1..5 de PentagramJewelUpgrade valen lo mismo en todas.
import re, sys

DATA, OUT = sys.argv[1:3]
rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))

rows = [attrs(m) for m in re.findall(r'<Option [^>]*/>', rd('Item/Pentagram/PentagramJewelOption.xml'))]
by = {}
for r in rows:
    assert r['ItemCat'] == '12'
    by.setdefault((int(r['ItemIndex']), int(r['RankNumber'])), []).append(r)

up = rd('Item/Pentagram/PentagramJewelUpgrade.xml')
levels = [attrs(m) for m in re.findall(r'<Upgrade [^>]*/>', up[up.index('<UpgradeLevel>'):])]
ranks = [attrs(m) for m in re.findall(r'<Upgrade [^>]*/>', up[:up.index('<UpgradeLevel>')])]
for l in levels:
    assert len({l[f'ElementRune{i}'] for i in range(1, 6)}) == 1 and len({l[f'MixRate{i}'] for i in range(1, 6)}) == 1
assert [int(l['Index']) for l in levels] == list(range(11)) and all(r['MixRate'] == '10000' for r in ranks)
rem = [attrs(m) for m in re.findall(r'<Option [^>]*/>', rd('Item/Pentagram/PentagramJewelRemove.xml'))]
assert [int(r['Index']) for r in rem] == list(range(11))

esc = lambda s: s.replace('\\', '\\\\').replace('"', '\\"').replace('%%', '%')
kind = lambda n: 1 if n == 'Elemental Damage +%d' else 2 if n == 'Elemental Defense +%d' else 0
cs = ['// <copyright file="S19ErrtelCatalog.cs" company="MUnique">', '// Licensed under the MIT License. See LICENSE file in the project root for full license information.', '// </copyright>', '',
      '// Generado por ops/faseS/gen_errtel.py: no se edita a mano.', '', 'namespace MUnique.OpenMU.GameLogic.Season19;', '',
      '/// <summary>One option an errtel can get at a rank: its id inside the rank, the chance, the kind (1 elemental damage, 2 elemental defense, 0 none yet), the text, the value of each level 0 to 10 and the chance to reach each level.</summary>',
      '/// <param name="Option">The option id inside the rank (RankOption).</param>', '/// <param name="Rate">The chance out of 10000 to get it when the rank is reached.</param>',
      '/// <param name="Kind">1 elemental damage, 2 elemental defense, 0 no effect yet.</param>', '/// <param name="Text">The text, %d is the value.</param>',
      '/// <param name="Values">The value at each level.</param>', '/// <param name="UpgradeRates">The chance out of 10000 to reach each level.</param>',
      'internal readonly record struct S19ErrtelOption(byte Option, int Rate, byte Kind, string Text, int[] Values, int[] UpgradeRates);', '',
      '/// <summary>The options of the errtels by rank and what Adniel asks (Item/Pentagram).</summary>', 'internal static class S19ErrtelCatalog', '{',
      '    /// <summary>The options an errtel (item number) can get at a rank.</summary>',
      '    public static readonly Dictionary<(short Number, byte Rank), S19ErrtelOption[]> Options = new()', '    {']
for (n, rank), rs in sorted(by.items()):
    parts = []
    for r in sorted(rs, key=lambda r: int(r['RankOption'])):
        vals = ', '.join(r[f'Value{i}'] for i in range(11)); rates = ', '.join(r[f'UpgradeRate{i}'] for i in range(11))
        parts.append(f'new({r["RankOption"]}, {r["Rate"]}, {kind(r["Name"])}, "{esc(r["Name"])}", [{vals}], [{rates}])')
    cs.append(f'        [({n}, {rank})] = [{", ".join(parts)}],')
cs += ['    };', '', '    /// <summary>Adniel level up from the level of the index: the zen and the Elemental Runes (12/288).</summary>',
       '    public static readonly (int Zen, int Runes)[] LevelUp =', '    [', *[f'        ({l["MixCost"]}, {l["ElementRune1"]}),' for l in levels], '    ];', '',
       '    /// <summary>Adniel rank up from the rank of the index (1 to 4): the zen (the chance is always 100 %).</summary>', '    public static readonly int[] RankUp = [0, ' + ', '.join(r['MixCost'] for r in ranks) + '];', '',
       '    /// <summary>The chance out of 10000 to take an errtel out of its pentagram: by level (0 to 10), then by slot (Anger, Blessing, Integrity, Divinity, Radiance).</summary>',
       '    public static readonly int[][] Remove =', '    [', *[f'        [{", ".join(r[f"MixRate{i}"] for i in range(1, 6))}],' for r in rem], '    ];', '}', '']
open(OUT, 'w').write('\n'.join(cs))
print(len(by), 'rangos,', len(rows), 'opciones')
