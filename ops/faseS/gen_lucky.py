# Fase S16: los Lucky Items de armadura del S19 (MixLuckyTemplate.xml: 10 tickets x 11 piezas de clase) para las 7 clases que tiene el servidor.
#   python3 ops/faseS/gen_lucky.py <Data del servidor S19> <salida>
# Cada pieza se clona de la armadura S6 de su clase y misma ranura (como gen_items.py de Bloodangel) con la defensa, el tamano, el nivel y los
# permisos del ItemList del S19. Escribe lucky_items.sql y su deshacer, lucky_models.txt (BMD a convertir), lucky_sets.json (sets ancient, para
# gen_lucky_sets.ts) y un defineItem por pieza en versions/shared/items/. Las 8 clases que el servidor no tiene (Grow Lancer ... Alchemist) no se importan.
import json, os, re, sys

DATA, OUT = sys.argv[1:3]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
CLIENT = os.path.join(ROOT, 'versions/shared/items')
FOLDERS = {7: 'helms', 8: 'armors', 9: 'pants', 10: 'gloves', 11: 'boots'}
# Clase del ItemList -> (numeros de clase de OpenMU de toda su linea, campo del cliente, armadura S6 de referencia, atributo del bono de pieza ancient).
CLASSES = {'DarkWizard': ([0, 2, 3], 'DW/SM', 30, 'ene'), 'DarkKnight': ([4, 6, 7], 'DK/BK', 29, 'str'), 'FairyElf': ([8, 10, 11], 'Elf/ME', 31, 'agi'),
           'MagicGladiator': ([12, 13], 'MG', 32, 'str'), 'DarkLord': ([16, 17], 'DL', 33, 'ene'), 'Summoner': ([20, 22, 23], 'SUM', 44, 'ene'),
           'RageFighter': ([24, 25], 'RF', 59, 'vit')}
CLIENT_FIELDS = ['DW/SM', 'DK/BK', 'Elf/ME', 'MG', 'DL', 'SUM', 'RF']

rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))
items = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemList.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a)
        if 'Defense' in v:
            items[(int(cat), int(v['Index']))] = v
ancient = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemSetType.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a)
        ancient[(int(cat), int(v['Index']))] = int(v['AncientId1'])
options = {int(v['ID']): v for v in map(attrs, re.findall(r'<Data ([^>]+)/>', rd('Item/ItemSetOption.xml')))}
lucky = [(int(g), int(n)) for g, n in re.findall(r'ItemCat="(\d+)" ItemIndex="(\d+)"', rd('Mix/MixLuckyTemplate.xml'))]

def have(g, n):
    """Si ya hay un archivo de cliente para la pieza (al repetir el generador no se duplica)."""
    for d, _, fs in os.walk(CLIENT):
        for f in fs:
            if f.endswith('.ts') and not f.endswith('.test.ts'):
                t = open(os.path.join(d, f)).read()
                if re.search(rf'^  Group: {g},$', t, re.M) and re.search(rf'^  Index: {n},$', t, re.M):
                    return True
    return False

def client_def(g, n):
    for d, _, fs in os.walk(CLIENT):
        for f in fs:
            if f.endswith('.ts') and not f.endswith('.test.ts'):
                t = open(os.path.join(d, f)).read()
                if re.search(rf'^  Group: {g},$', t, re.M) and re.search(rf'^  Index: {n},$', t, re.M):
                    return int(re.search(r'^  Def: (\d+),$', t, re.M)[1])
    raise SystemExit(f'sin item de cliente {g}/{n}')

uid = lambda g, n: f"'00000080-{g:04x}-{n:04x}-0000-000000000000'"
q = lambda s: "'" + s.replace("'", "''") + "'"
b = lambda s: 'true' if s == '1' else 'false'
slug = lambda s: re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')

do, undo, models, sets, skipped = ['-- Lucky Items de armadura del S19 (ops/faseS/gen_lucky.py); deshacer con lucky_items_undo.sql.', 'begin;'], ['begin;'], set(), {}, 0
for g, n in lucky:
    it = items[(g, n)]
    mine = [c for c in CLASSES if it.get(c, '0') != '0']
    if not mine:
        skipped += 1
        continue
    rn = next(CLASSES[c][2] for c in mine)
    ref = f'(select "Id" from config."ItemDefinition" where "Group" = {g} and "Number" = {rn})'
    new, name, defense = uid(g, n), it['Name'], int(it['Defense'])
    nums = sorted({x for c in mine for x in CLASSES[c][0]})
    do.append(f'-- {g}/{n} {name} (clon de {g}/{rn})')
    do.append(f'''insert into config."ItemDefinition" ("Id","ItemSlotId","ConsumeEffectId","SkillId","GameConfigurationId","Number","Width","Height","DropsFromMonsters","IsAmmunition","IsBoundToCharacter","Name","DropLevel","MaximumItemLevel","Durability","Group","Value","MaximumSockets","PetExperienceFormula","StorageLimitPerCharacter","MaximumDropLevel","IsQuestItem","IsDroppable","IsPersonalStoreSellable","IsRepairable","IsSellableToNpc","IsStorable","IsTradable","IntroducedIn","IsActive","PriceDefinitionId","ExcellentBonus","ExcellentRaisesLevel","StatProfileId")
  select {new},"ItemSlotId","ConsumeEffectId","SkillId","GameConfigurationId",{n},{it['Width']},{it['Height']},false,"IsAmmunition","IsBoundToCharacter",{q(name)},{it['DropLevel']},"MaximumItemLevel",{it['Durability']},{g},"Value","MaximumSockets","PetExperienceFormula","StorageLimitPerCharacter","MaximumDropLevel","IsQuestItem",{b(it['Dump'])},{b(it['PersonalStore'])},{b(it['Repair'])},{b(it['SellToNPC'])},{b(it['StoreWarehouse'])},{b(it['Transaction'])},"IntroducedIn","IsActive","PriceDefinitionId","ExcellentBonus","ExcellentRaisesLevel","StatProfileId"
  from config."ItemDefinition" i where i."Id" = {ref};''')
    do.append(f'insert into config."ItemDefinitionCharacterClass" select {new}, "Id" from config."CharacterClass" where "Number" in ({",".join(map(str, nums))});')
    do.append(f'insert into config."ItemDefinitionItemOptionDefinition" select {new}, "ItemOptionDefinitionId" from config."ItemDefinitionItemOptionDefinition" where "ItemDefinitionId" = {ref};')
    do.append(f'insert into config."ItemBasePowerUpDefinition" ("Id","TargetAttributeId","BonusPerLevelTableId","ItemDefinitionId","BaseValue","AggregateType") select gen_random_uuid(),"TargetAttributeId","BonusPerLevelTableId",{new},"BaseValue","AggregateType" from config."ItemBasePowerUpDefinition" where "ItemDefinitionId" = {ref};')
    old = client_def(g, rn)
    do.append(f'update config."ItemBasePowerUpDefinition" p set "BaseValue" = round(p."BaseValue" * {defense}::numeric / {old}) from config."AttributeDefinition" a where p."ItemDefinitionId" = {new} and a."Id" = p."TargetAttributeId" and a."Designation" = \'Base Defense\';')
    if int(it['ReqLevel']) > 1:
        do.append(f'insert into config."AttributeRequirement" ("Id","AttributeId","ItemDefinitionId","MinimumValue") select gen_random_uuid(), "Id", {new}, {it["ReqLevel"]} from config."AttributeDefinition" where "Designation" = \'Level\';')
    undo.append(f'delete from config."ItemDefinitionCharacterClass" where "ItemDefinitionId" = {new}; delete from config."ItemDefinitionItemOptionDefinition" where "ItemDefinitionId" = {new}; delete from config."ItemBasePowerUpDefinition" where "ItemDefinitionId" = {new}; delete from config."AttributeRequirement" where "ItemDefinitionId" = {new}; delete from config."ItemDefinition" where "Id" = {new};')
    models.add(re.split(r'\.bmd', it['ModelFile'], flags=re.I)[0].strip() + '.bmd')
    sid = ancient[(g, n)]
    s = sets.setdefault(sid, {'s19': sid, 'name': options[sid]['Name'][:-2], 'stat': CLASSES[mine[0]][3], 'pieces': []})
    s['pieces'].append([g, n])
    if have(g, n):
        continue
    folder = os.path.join(CLIENT, FOLDERS[g])
    path = os.path.join(folder, slug(name) + '.ts')
    if os.path.exists(path):
        path = path[:-3] + f'_{n}.ts'
    flags = {f: (1 if any(CLASSES[c][1] == f for c in mine) else 0) for f in CLIENT_FIELDS}
    esc = name.replace("'", "\\'")
    slot = it['Slot']
    open(path, 'w').write(f"""import {{ defineItem }} from '@/controllers/items';

export default defineItem({{
  Group: {g},
  Index: {n},
  ItemSlot: {slot},
  Skill: 0,
  X: {it['Width']},
  Y: {it['Height']},
  Serial: 1,
  Opt: {it['Option']},
  Drop: 0,
  ItemName: '{esc}',
  ItemLvl: {it['DropLevel']},
  Def: {defense},
  DefRate: 0,
  Dur: {it['Durability']},
  ReqLvl: {it['ReqLevel']},
  Str: 0,
  Agi: 0,
  Ene: 0,
  Vit: 0,
  Command: 0,
  Type: 0,
""" + ''.join(f"  '{f}': {v},\n" if '/' in f else f'  {f}: {v},\n' for f, v in flags.items()) + f"""  szModelFolder: 'Item/',
  szModelName: '{re.split(r'\.bmd', it['ModelFile'], flags=re.I)[0].strip()}.glb',
}});
""")
for s in sets.values():
    o = options[s['s19']]
    t = [[int(o[f'Option{k}_1']), int(o[f'Value{k}_1'])] for k in range(2, 8) if o[f'Option{k}_1'] != '-1']
    s['tiers'] = [t[:2], t[2:3], t[3:4]] if len(t) > 3 else [t[:2], t[2:3]]
    s['full'] = [[int(o[f'FullOption{k}']), int(o[f'FullValue{k}'])] for k in range(1, 11) if o[f'FullOption{k}'] != '-1']
# Catalogo para el plugin: ticket -> (grupo, numeros de pieza). Las piezas de clases que el servidor no tiene se saltan al canjear.
catalog = {}
for tk, g, n in re.findall(r'TicketIndex="(\d+)" TicketLevel="\d+" ItemCat="(\d+)" ItemIndex="(\d+)"', rd('Mix/MixLuckyTemplate.xml')):
    catalog.setdefault((int(tk), int(g)), []).append(int(n))
rows = ''.join(f'        [{tk}] = ({g}, [{", ".join(map(str, ns))}]),\n' for (tk, g), ns in sorted(catalog.items()))
open(os.path.join(ROOT, 'openmu/plugins/GameLogic/Season19/S19LuckyCatalog.cs'), 'w').write(f'''// <copyright file="S19LuckyCatalog.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

/// <summary>The Lucky Item tickets of the Season 19 and the pieces each one gives (Data/Mix/MixLuckyTemplate.xml). Generated by ops/faseS/gen_lucky.py: do not edit.</summary>
public static class S19LuckyCatalog
{{
    /// <summary>Gets the pieces of each ticket (item number in group 13): the group of the pieces and their numbers.</summary>
    public static readonly Dictionary<int, (int Group, int[] Numbers)> Tickets = new()
    {{
{rows}    }};

    /// <summary>Gets a value indicating whether the item is a Lucky Item piece.</summary>
    public static bool IsLucky(int group, int number) => Tickets.Values.Any(t => t.Group == group && t.Numbers.Contains(number));
}}
''')
do.append('commit;'); undo.append('commit;')
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/lucky_items.sql', 'w').write('\n'.join(do) + '\n')
open(f'{OUT}/lucky_items_undo.sql', 'w').write('\n'.join(undo) + '\n')
open(f'{OUT}/lucky_models.txt', 'w').write('\n'.join(sorted(models)) + '\n')
json.dump(sorted(sets.values(), key=lambda s: s['s19']), open(f'{OUT}/lucky_sets.json', 'w'), indent=1)
print(f'{len(lucky) - skipped} piezas, {len(models)} modelos, {len(sets)} sets; omitidas {skipped} de clases que el servidor no tiene')
