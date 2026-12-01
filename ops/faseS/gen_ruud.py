# Fase S11: el catalogo de la tienda de Ruud y las cajas de Ruud del S19 como codigo C# del plugin (Season19/S19RuudCatalog.cs).
#   python3 ops/faseS/gen_ruud.py <Data del servidor S19> <S19RuudCatalog.cs>
# Tienda: Shops/Scripts/Shop(50)_Ruud_Shop.xml (los comentarios dividen por clase) y Shops/RuudPrice.xml (el precio).
# Solo entran los objetos que OpenMU tiene (los sin equipo los trae gen_items_s19.py; el equipo, los Bloodangel de la fase 3)
# y las clases que OpenMU tiene (las 7 primeras). Las cajas llevan la cantidad en el nombre del archivo de ItemBag del S19.
import json, os, re, sys, uuid

DATA, OUT = sys.argv[1:3]
HERE = os.path.dirname(os.path.abspath(__file__))
remap = json.load(open(os.path.join(HERE, 's19_remap.json')))
rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))

CLASSES = ['DarkWizard', 'DarkKnight', 'FairyElf', 'MagicGladiator', 'DarkLord', 'Summoner', 'RageFighter']
ALL = 15
# Equipo que ya esta en OpenMU: (grupo, numero) del S19 -> el de OpenMU (gen_mastery.py cambia la maza).
EQUIP = {(0, 42): (0, 42), (0, 44): (0, 44), (0, 46): (0, 46), (0, 89): (0, 89), (2, 22): (2, 30), (4, 28): (4, 28), (5, 41): (5, 41),
         (5, 43): (5, 43), (5, 57): (5, 57), (6, 34): (6, 34), (6, 44): (6, 44), (6, 70): (6, 70)}

items = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemList.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a); items[(int(cat), int(v['Index']))] = v
price = {(int(v['ItemCat']), int(v['ItemIndex'])): int(v['Price']) for v in map(attrs, re.findall(r'<Item ([^>]+)/>', rd('Shops/RuudPrice.xml')))}

def local(g, n):
    if (g, n) in EQUIP: return EQUIP[(g, n)]
    if g <= 15: return g, n
    return 15, remap[f'{g}/{n}']

rows, cls = [], None
for m in re.finditer(r'<!--\s*([^>]*?)\s*-->|<Item ([^>]+)/>', rd('Shops/Scripts/Shop(50)_Ruud_Shop.xml')):
    if m.group(1):
        cls = m.group(1); continue
    v = attrs(m.group(2)); g, n = int(v['ItemCat']), int(v['ItemIndex'])
    code = CLASSES.index(cls) if cls in CLASSES else ALL if cls in ('All Classes', 'S20.1.3') else None
    if code is None or (g, n) not in price:
        continue
    if (g, n) not in EQUIP and (g, n) not in items or ((g, n) not in EQUIP and items[(g, n)]['Slot'] != '-1'):
        continue
    lg, ln = local(g, n)
    rows.append((code, lg, ln, price[(g, n)], int(v['ItemSkill']), int(v['ItemDur']), items[(g, n)]['Name']))

# Cajas: el numero del S19 y la cantidad que dice el nombre del archivo del ItemBag.
BOXES = {}
for f in os.listdir(f'{DATA}/Item/ItemBag'):
    m = re.match(r'Item\((\d+)_(\d+)_\d+\)_Ruud_Box_\((\d+)\)\.xml$', f)
    if m: BOXES[(int(m[1]), int(m[2]))] = int(m[3])
BOXES.update({(14, 400): 10, (14, 401): 50, (14, 402): 100})  # los nombres de ItemList.xml: Ruud Box (10), (50), (100)

cs = ['// <copyright file="S19RuudCatalog.cs" company="MUnique">', '// Licensed under the MIT License. See LICENSE file in the project root for full license information.', '// </copyright>',
      '', '// Generado por ops/faseS/gen_ruud.py: no se edita a mano.', '', 'namespace MUnique.OpenMU.GameLogic.Season19;', '',
      'using System.Runtime.InteropServices;', 'using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;', 'using MUnique.OpenMU.PlugIns;', '',
      '/// <summary>The Season 19 Ruud shop (Shop(50)_Ruud_Shop.xml and RuudPrice.xml), for the classes OpenMU has.</summary>',
      'internal static class S19RuudCatalog', '{',
      '    /// <summary>Class (0 to 6, 15 for all), group, number, Ruud price, skill, durability.</summary>',
      '    public static readonly (byte Class, byte Group, short Number, int Price, bool Skill, byte Durability)[] Products =', '    [']
for code, g, n, p, sk, dur, name in rows:
    cs.append(f'        ({code}, {g}, {n}, {p}, {"true" if sk else "false"}, {dur}), // {name}')
cs += ['    ];', '', '    /// <summary>Ruud per box: group, number.</summary>', '    public static readonly Dictionary<(byte Group, short Number), int> Boxes = new()', '    {']
for (g, n), amount in sorted(BOXES.items()):
    lg, ln = local(g, n)
    cs.append(f'        [({lg}, {ln})] = {amount},')
cs += ['    };', '}', '']
for (g, n), amount in sorted(BOXES.items()):
    lg, ln = local(g, n)
    guid = uuid.uuid5(uuid.NAMESPACE_URL, f's19-ruud-box/{lg}/{ln}')
    cs += ['/// <summary>' + items[(g, n)]['Name'] + ' (' + f'{lg}/{ln}' + '): adds its Ruud.</summary>', '[PlugIn]',
           f'[Display(Name = "Ruud Box {amount}", Description = "{items[(g, n)]["Name"]} gives {amount} Ruud.")]', f'[Guid("{guid}")]',
           f'public class S19RuudBox{lg}x{ln} : S19RuudBoxConsumeHandler', '{',
           f'    /// <inheritdoc />', f'    public override ItemIdentifier Key => new({ln}, {lg});', '', '    /// <inheritdoc />', f'    protected override int Amount => {amount};', '}', '']
open(OUT, 'w').write('\n'.join(cs))
print(len(rows), 'productos,', len(BOXES), 'cajas', dict(sorted(BOXES.items())))
