# Fase S11: objetos sin equipo del S19 (cajas, sellos, almas, yunques, capsulas...) en servidor y cliente.
#   python3 ops/faseS/gen_items_s19.py <Data del servidor S19> <lista "g/n g/n ..." o @archivo> <salida> [nombre] [--equipo]
# El protocolo S6 solo lleva grupos 0 a 15, asi que los grupos 16 a 20 del S19 se guardan como grupo 15 con un numero
# propio (ver POOL) (tabla ops/faseS/s19_remap.json, que solo crece). Escribe <nombre>.sql y <nombre>_undo.sql en <salida>,
# un archivo de cliente por objeto en versions/shared/items/ y los modelos a convertir en <nombre>_models.txt.
import json, os, re, sys

DATA, LIST, OUT = sys.argv[1:4]
NAME = sys.argv[4] if len(sys.argv) > 4 else 'items_s19'
FORCE = len(sys.argv) > 5 and sys.argv[5] == '--equipo'  # objetos con ranura del S19 que OpenMU guarda sin ranura (pendientes)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
CLIENT = os.path.join(ROOT, 'versions/shared/items')
REMAP_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 's19_remap.json')
FOLDERS = ['swords', 'axes', 'maces', 'spears', 'bows', 'staffs', 'shields', 'helms', 'armors', 'pants', 'gloves', 'boots', 'wings', 'helpers', 'potions', 'misc']
# Numeros libres del grupo 15 (el S19 llega a 15/69): 70 a 99, y de 134 a 511 (100 a 133 los ocupan los primeros).
POOL = list(range(70, 100)) + list(range(134, 512))

rd = lambda p: open(f'{DATA}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))
want = [tuple(map(int, t.split('/'))) for t in (open(LIST[1:]).read() if LIST.startswith('@') else LIST).replace(',', ' ').split()]

items = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemList.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a); items[(int(cat), int(v['Index']))] = v
stacks = {(int(v['ItemCat']), int(v['ItemIndex'])): int(v['MaxStack']) for v in map(attrs, re.findall(r'<Item ([^>]+)/>', rd('Item/ItemStack.xml')))}

remap = json.load(open(REMAP_FILE)) if os.path.exists(REMAP_FILE) else {}
def local(g, n):
    """(grupo, numero) del S19 -> (grupo, numero) en OpenMU y el cliente."""
    if g <= 15:
        return g, n
    k = f'{g}/{n}'
    if k not in remap:
        free = [n for n in POOL if n not in remap.values()]
        assert free, 'sin numeros libres en el grupo 15'
        remap[k] = free[0]
    return 15, remap[k]

have = {}
for d, _, fs in os.walk(CLIENT):
    for f in fs:
        if f.endswith('.ts') and not f.endswith('.test.ts'):
            t = open(os.path.join(d, f)).read()
            g, n = re.search(r'^  Group: (\d+),$', t, re.M), re.search(r'^  Index: (\d+),$', t, re.M)
            if g and n:
                have[(int(g[1]), int(n[1]))] = os.path.join(d, f)

uid = lambda g, n: f"'00000080-{g:04x}-{n:04x}-0000-000000000000'"
q = lambda s: "'" + s.replace("'", "''") + "'"
b = lambda s: 'true' if s == '1' else 'false'
slug = lambda s: re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')
stem = lambda it: re.split(r'\.bmd', it['ModelFile'], flags=re.I)[0].strip().rstrip('.')

do, undo, models, skipped = [f'-- Objetos sin equipo del S19 (ops/faseS/gen_items_s19.py {NAME}); deshacer con {NAME}_undo.sql.', 'begin;'], ['begin;'], set(), []
for g, n in want:
    it = items.get((g, n))
    if it is None or (it['Slot'] != '-1' and not FORCE):
        skipped.append((g, n, 'no esta o lleva equipo')); continue
    lg, ln = local(g, n)
    name = it['Name']
    do.append(f'-- {g}/{n} {name} -> {lg}/{ln}')
    do.append(f'''insert into config."ItemDefinition" ("Id", "GameConfigurationId", "Number", "Width", "Height", "DropsFromMonsters", "IsAmmunition", "IsBoundToCharacter", "Name", "DropLevel", "MaximumItemLevel", "Durability", "Group", "Value", "MaximumSockets", "StorageLimitPerCharacter", "IsQuestItem", "IsDroppable", "IsPersonalStoreSellable", "IsRepairable", "IsSellableToNpc", "IsStorable", "IsTradable", "IntroducedIn", "IsActive", "ExcellentBonus", "ExcellentRaisesLevel")
select {uid(lg, ln)}, c."Id", {ln}, {it['Width']}, {it['Height']}, false, false, false, {q(name)}, 0, 0, {stacks.get((g, n), 1)}, {lg}, 0, 0, 0, false, {b(it['Dump'])}, {b(it['PersonalStore'])}, false, {b(it['SellToNPC'])}, {b(it['StoreWarehouse'])}, {b(it['Transaction'])}, 0, true, 0, false
from config."GameConfiguration" c where not exists (select 1 from config."ItemDefinition" where "Group" = {lg} and "Number" = {ln});''')
    undo.append(f'delete from config."ItemDefinition" where "Id" = {uid(lg, ln)};')
    if (lg, ln) in have:
        continue
    models.add(stem(it) + '.bmd')
    folder = os.path.join(CLIENT, FOLDERS[lg])
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, slug(name) + '.ts')
    if os.path.exists(path):
        path = path[:-3] + f'_{ln}.ts'
    esc = name.replace('\\', '\\\\').replace("'", "\\'")
    open(path, 'w').write(f"""import {{ defineItem }} from '@/controllers/items';

export default defineItem({{
  Group: {lg},
  Index: {ln},
  ItemSlot: -1,
  Skill: 0,
  X: {it['Width']},
  Y: {it['Height']},
  Serial: {it['Serial']},
  Opt: {it['Option']},
  Drop: 0,
  ItemName: '{esc}',
  Valor: 0,
  ItemLvl: 0,
  szModelFolder: 'Item/',
  szModelName: '{stem(it)}.glb',
}});
""")
do.append('commit;'); undo.append('commit;')
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/{NAME}.sql', 'w').write('\n'.join(do) + '\n')
open(f'{OUT}/{NAME}_undo.sql', 'w').write('\n'.join(undo) + '\n')
open(f'{OUT}/{NAME}_models.txt', 'w').write('\n'.join(sorted(models)) + '\n')
json.dump(remap, open(REMAP_FILE, 'w'), indent=1, sort_keys=True)
print(f'{len(want) - len(skipped)} objetos, {len(models)} modelos nuevos; omitidos: {len(skipped)}')
for s in skipped: print('  omitido', *s)
