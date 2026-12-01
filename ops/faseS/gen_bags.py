# Fase S15: las cajas del S19 (Item/ItemBagList.xml tipos 0 y 6, y Item/ItemBag/*.xml) como tablas de mu_plugins que lee el plugin
# S19ItemBox, mas una clase de plugin por caja (Season19/S19BoxCatalog.cs). Los datos son del S19: el .sql va al repositorio
# privado mu-assets, nunca a este.
#   python3 ops/faseS/gen_bags.py "<Data del servidor S19>" <S19BoxCatalog.cs> <salida.sql>
# Solo entran las filas Sort 0 (un objeto: ItemCat e ItemIndex); las de Sort 1 y 2 (objeto al azar de armaduras y sets) no se usan aun.
# Las cajas de Ruud y la Caja de la Suerte (14/11, que ya trae OpenMU) quedan fuera. Los objetos de grupo 16 a 20 entran solo si ya
# estan en ops/faseS/s19_remap.json.
import json, os, re, sys, uuid

DATA, CS_OUT, SQL_OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__))
remap = json.load(open(os.path.join(HERE, 's19_remap.json')))
rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))
q = lambda s: "'" + s.replace("'", "''") + "'"


def local(c, i):
    if c <= 15:
        return c, i
    k = f'{c}/{i}'
    return (15, remap[k]) if k in remap else None


ruud = set()
for g, n in re.findall(r'\[\((\d+), (\d+)\)\] = \d+,', open(os.path.join(HERE, '../../openmu/plugins/GameLogic/Season19/S19RuudCatalog.cs')).read()):
    ruud.add((int(g), int(n)))

lst = rd('Item/ItemBagList.xml')
bags, skipped = [], {'sort': 0, 'sinobjeto': 0}
for m in re.finditer(r'<BagType\s+Type="(\d+)"\s*>(.*?)</BagType>', lst, re.S):
    if m[1] not in ('0', '6'):
        continue
    for a in re.findall(r'<Item ID[^>]*/>', m[2]):
        v = attrs(a)
        box = local(int(v['ItemCat']), int(v['ItemIndex']))
        if box is None or box in ruud or box == (14, 11):
            continue
        text = rd('Item/ItemBag/' + v['FileScriptName'])
        ru = attrs(re.search(r'<Ruud ([^>]*)/>', text)[1]) if re.search(r'<Ruud ([^>]*)/>', text) else {'GainRate': '0', 'MinValue': '0', 'MaxValue': '0'}
        rows = []
        for x in re.findall(r'<Item Sort[^>]*/>', text):
            r = attrs(x)
            if r['Sort'] != '0':
                skipped['sort'] += 1
                continue
            it = local(int(r['ItemCat']), int(r['ItemIndex']))
            if it is None:
                skipped['sinobjeto'] += 1
                continue
            exl = (int(r['ExlMin']), int(r['ExlMax'])) if 'ExlMin' in r else ((0, 0) if r['Exl'] == '-1' else (-2, -2))
            rows.append((r['Group'], it, r, exl))
        bags.append((box, int(v['Level']), v, ru, rows))

sql = ['-- Las cajas del S19 (ops/faseS/gen_bags.py); deshacer con s15_bolsas_undo.sql.', 'begin;', 'create schema if not exists mu_plugins;',
       'drop table if exists mu_plugins.s19_bag_item;', 'drop table if exists mu_plugins.s19_bag;',
       'create table mu_plugins.s19_bag (box_group int, box_number int, box_level int, name text, zen_rate int, zen_min int, zen_max int, drop_min int, drop_max int, ruud_rate int, ruud_min int, ruud_max int, primary key (box_group, box_number, box_level));',
       'create table mu_plugins.s19_bag_item (box_group int, box_number int, box_level int, grp int, item_group int, item_number int, min_level int, max_level int, dur int, skill_rate int, luck_rate int, opt_min int, opt_max int, exl_min int, exl_max int, sockets int[], rate int);',
       'create index s19_bag_item_box on mu_plugins.s19_bag_item (box_group, box_number, box_level);']
nitems = 0
for (bg, bn), level, v, ru, rows in bags:
    sql.append(f"insert into mu_plugins.s19_bag values ({bg}, {bn}, {level}, {q(v['Name'])}, {v['ZenRate']}, {v['ZenMin']}, {v['ZenMax']}, {v['DropMin']}, {v['DropMax']}, {ru['GainRate']}, {ru['MinValue']}, {ru['MaxValue']}) on conflict do nothing;")
    for grp, (ig, inum), r, (emin, emax) in rows:
        socks = ', '.join(r[f'Socket{i}Rate'] for i in range(1, 6))
        sql.append(f"insert into mu_plugins.s19_bag_item values ({bg}, {bn}, {level}, {grp}, {ig}, {inum}, {r['ItemLevelMin']}, {r['ItemLevelMax']}, {r['Dur']}, {r['SkillRate']}, {r['LuckRate']}, {r['OptionMin']}, {r['OptionMax']}, {emin}, {emax}, array[{socks}], {r['Rate']});")
        nitems += 1
sql.append('commit;')
open(SQL_OUT, 'w').write('\n'.join(sql) + '\n')
open(SQL_OUT.replace('.sql', '_undo.sql'), 'w').write('begin;\ndrop table if exists mu_plugins.s19_bag_item;\ndrop table if exists mu_plugins.s19_bag;\ncommit;\n')

names = {}
for (bg, bn), level, v, ru, rows in bags:
    names.setdefault((bg, bn), v['Name'])
cs = ['// <copyright file="S19BoxCatalog.cs" company="MUnique">', '// Licensed under the MIT License. See LICENSE file in the project root for full license information.', '// </copyright>', '',
      '// Generado por ops/faseS/gen_bags.py: no se edita a mano.', '', 'namespace MUnique.OpenMU.GameLogic.Season19;', '',
      'using System.Runtime.InteropServices;', 'using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;', 'using MUnique.OpenMU.PlugIns;', '']
for (bg, bn), name in sorted(names.items()):
    guid = uuid.uuid5(uuid.NAMESPACE_URL, f's19-box/{bg}/{bn}')
    cs += [f'/// <summary>{name.replace("&", "and")} ({bg}/{bn}): opens its bag.</summary>', '[PlugIn]', f'[Display(Name = "Box {bg}/{bn}", Description = "{name.replace(chr(34), "")} gives what its Season 19 bag says.")]',
           f'[Guid("{guid}")]', f'public class S19Box{bg}x{bn} : S19ItemBoxConsumeHandler', '{', '    /// <inheritdoc />', f'    public override ItemIdentifier Key => new({bn}, {bg});', '}', '']
open(CS_OUT, 'w').write('\n'.join(cs))
print(len(bags), 'cajas,', len(names), 'objetos de caja,', nitems, 'filas;', skipped)
