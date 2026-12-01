# Fase S14: el catalogo de pentagramas y errtel del S19 (Item/Pentagram/PentagramType.xml e ItemList.xml) como codigo C# del plugin
# (Season19/S19PentagramCatalog.cs).
#   python3 ops/faseS/gen_pentagram.py <Data del servidor S19> <S19PentagramCatalog.cs>
# Los objetos (12/200 a 12/503) los crea gen_items_s19.py con --equipo. El tipo del errtel sale de su nombre: Anger 0, Blessing 1,
# Integrity 2, Divinity 3, Radiance 4 (el orden de las ranuras y de los Type de PentagramOption.xml).
import re, sys

DATA, OUT = sys.argv[1:3]
rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))
items = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemList.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a); items[(int(cat), int(v['Index']))] = v

pent = [int(i) - 12 * 512 for i in re.findall(r'<Pentagram Item="(\d+)"', rd('Item/Pentagram/PentagramType.xml'))]
KINDS = ['Anger', 'Blessing', 'Integrity', 'Divinity', 'Radiance']
errtel = sorted(n for (g, n), v in items.items() if g == 12 and v['Name'].startswith('Errtel of') and v['Slot'] == '-1' and n != 510)

cs = ['// <copyright file="S19PentagramCatalog.cs" company="MUnique">', '// Licensed under the MIT License. See LICENSE file in the project root for full license information.', '// </copyright>',
      '', '// Generado por ops/faseS/gen_pentagram.py: no se edita a mano.', '', 'namespace MUnique.OpenMU.GameLogic.Season19;', '',
      '/// <summary>The pentagrams and the errtels of the Season 19 (Item/Pentagram and ItemList.xml): elemental damage and defense of each.</summary>',
      'internal static class S19PentagramCatalog', '{',
      '    /// <summary>Pentagram item number (group 12): elemental damage, elemental defense and the level it asks for.</summary>',
      '    public static readonly Dictionary<short, (int Damage, int Defense, int ReqLevel)> Pentagrams = new()', '    {']
for n in pent:
    v = items[(12, n)]
    cs.append(f'        [{n}] = ({v["ElementalDamage"]}, {v["ElementalDefense"]}, {v["ReqLevel"]}), // {v["Name"]}')
cs += ['    };', '', '    /// <summary>Errtel item number (group 12): the kind (0 Anger, 1 Blessing, 2 Integrity, 3 Divinity, 4 Radiance), elemental damage and defense.</summary>',
       '    public static readonly Dictionary<short, (int Kind, int Damage, int Defense)> Errtels = new()', '    {']
for n in errtel:
    v = items[(12, n)]
    kind = next(i for i, k in enumerate(KINDS) if k in v['Name'])
    cs.append(f'        [{n}] = ({kind}, {v["ElementalDamage"]}, {v["ElementalDefense"]}), // {v["Name"]}')
cs += ['    };', '}', '']
open(OUT, 'w').write('\n'.join(cs))
print(len(pent), 'pentagramas,', len(errtel), 'errtel')
