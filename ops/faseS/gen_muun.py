# Fase S12: el catalogo de los Muun del S19 (Muun/MuunList.xml y Muun/MuunOption.xml) como codigo C# del plugin (Season19/S19MuunCatalog.cs).
#   python3 ops/faseS/gen_muun.py <Data del servidor S19> <S19MuunCatalog.cs>
# Los Muun son del grupo 16 del S19: aqui llevan el numero del grupo 15 que les dio gen_items_s19.py (s19_remap.json).
# La clase de cada opcion sale del nombre que trae MuunOption.xml; las que el servidor no aplica todavia (habilidad de ataque,
# elementales, reparacion, zen, tiempo de juego) quedan como Other y no hacen nada.
import json, os, re, sys

DATA, OUT = sys.argv[1:3]
HERE = os.path.dirname(os.path.abspath(__file__))
remap = json.load(open(os.path.join(HERE, 's19_remap.json')))
rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))

def kind(name):
    n = name.split('#')[0].lower()
    if n.startswith('attack skill') or 'elemental' in n or 'repair' in n or 'zen' in n: return 'Other'
    if n.startswith('def increase'): return 'Defense'
    if n.startswith('crit dmg'): return 'Critical'
    if n.startswith('excellent dmg'): return 'Excellent'
    if n.startswith('skillpower'): return 'SkillPower'
    if n.startswith('increases max') or n.startswith('max atk'): return 'MaxAttack'
    if n.startswith('increases attack') or n.startswith('atk/'): return 'Attack'
    return 'Other'

opts = []
for a in re.findall(r'<Option ([^>]+)/>', rd('Muun/MuunOption.xml')):
    v = attrs(a)
    vals = [int(v[f'OptionValue{i}']) for i in range(1, 6)] + [int(v['MaxOptionValue'])]
    opts.append((int(v['Index']), kind(v['OptionName']), vals, int(v['DayOfWeek']), int(v['StartHour']), int(v['EndHour']), int(v['MinLevel']),
                 int(v['MaxLevel']), int(v['MinMasterLevel']), int(v['MaxMasterLevel']), int(v['PlayTime'])))

muuns = [attrs(a) for a in re.findall(r'<Muun ([^>]+)/>', rd('Muun/MuunList.xml'))]
evolved_ids = {m['EvolutionItem'] for m in muuns if m['EvolutionItem'] != '-1'}
def local(item):
    i = int(item); k = f'{i // 512}/{i % 512}'
    return remap[k] if k in remap else None

rows = []
for m in muuns:
    n = local(m['Item'])
    if n is None: continue
    evo = local(m['EvolutionItem']) if m['EvolutionItem'] != '-1' else -1
    rows.append((n, int(m['Rank']), int(m['Option']), m['Item'] in evolved_ids, evo, int(m['Duration']), m['MuunName']))

cs = ['// <copyright file="S19MuunCatalog.cs" company="MUnique">', '// Licensed under the MIT License. See LICENSE file in the project root for full license information.', '// </copyright>', '',
      '// Generado por ops/faseS/gen_muun.py: no se edita a mano.', '', 'namespace MUnique.OpenMU.GameLogic.Season19;', '',
      '/// <summary>What a Muun option does to the character.</summary>', 'internal enum MuunEffect { Other, Defense, Critical, Excellent, SkillPower, Attack, MaxAttack }', '',
      '/// <summary>The Season 19 Muuns (MuunList.xml) and their options (MuunOption.xml).</summary>', 'internal static class S19MuunCatalog', '{',
      '    /// <summary>Item number (group 15), rank, option index, whether it is the evolved form, the evolved item number (-1 none), days of life.</summary>',
      '    public static readonly Dictionary<short, (byte Rank, short Option, bool Evolved, short EvolvesTo, byte Days)> Muuns = new()', '    {']
for n, rank, opt, evolved, evo, days, name in rows:
    cs.append(f'        [{n}] = ({rank}, {opt}, {"true" if evolved else "false"}, {evo}, {days}), // {name}')
cs += ['    };', '',
       '    /// <summary>Per option: index, effect, values of the levels 1 to 5 and of the evolved Muun, days of the week (bits: Sunday 64 ... Saturday 1; -1 every day), hours (-1 any), levels, master levels, play time.</summary>',
       '    public static readonly (short Index, MuunEffect Effect, short[] Values, short Days, sbyte From, sbyte To, short MinLevel, short MaxLevel, short MinMaster, short MaxMaster, short PlayTime)[] Options =', '    [']
for i, e, vals, d, s, en, ml, xl, mm, xm, pt in opts:
    cs.append(f'        ({i}, MuunEffect.{e}, [{", ".join(map(str, vals))}], {d}, {s}, {en}, {ml}, {xl}, {mm}, {xm}, {pt}),')
cs += ['    ];', '}', '']
open(OUT, 'w').write('\n'.join(cs))
print(len(rows), 'muuns,', len(opts), 'opciones', {k: sum(1 for o in opts if o[1] == k) for k in {o[1] for o in opts}})
