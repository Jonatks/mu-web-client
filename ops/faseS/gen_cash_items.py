# Fase 2f-2: los objetos de buff de la In-Game Shop del S19 que OpenMU puede aplicar sin adivinar, desde los datos del
# servidor S19: Data/BuffTemplate.xml (numero del buff = numero del efecto en el cliente, grupo, efectos y valores) y
# Data/Item/ItemList.xml (nombre, tamano, permisos), Data/Item/ItemStack.xml (pila).
#   python3 ops/faseS/gen_cash_items.py <Data del servidor S19> <salida>
# Escribe cash_items_s19.sql y su deshacer; despues va gen_cashshop.py, que enlaza los productos a estos objetos. Cada objeto tiene su MagicEffectDefinition con un PowerUp por efecto del S19.
# Los de periodo (sellos y pergaminos que se venden por 12 h, 1 o 3 dias) los aplica el plugin CashShopBuffs al usarlos
# desde el almacen (el original confirma con CMsgBoxIGSUseBuffConfirm); el Bless of Light va al inventario y se consume
# con su ConsumeEffect (30 min). Los elixires (14/78-82, +50 a un stat, 10 dias) se beben del inventario: los guarda el plugin
# S19Elixirs en el almacen de buffs; su SubType es el numero del buff para que los cinco sumen (el grupo 26 es el mismo). Efectos del S19 sin equivalente seguro en OpenMU quedan fuera (ver bitacora fase 2f).
import re, sys

data, out = sys.argv[1], sys.argv[2]
only = sys.argv[3] if len(sys.argv) > 3 else None  # p. ej. "elixir" (un tipo) o "13/94" (un objeto), a cash_items_s19_<tipo>.sql (lo ya aplicado no se repite)
suffix = '_' + only.replace('/', '_') if only else ''

rd = lambda p: open(f'{data}/{p}', encoding='latin-1').read()
attrs = lambda s: dict(re.findall(r'(\w+)="([^"]*)"', s))

# Codigo de efecto del S19 -> (atributo de OpenMU, factor). Leidos de las descripciones de BuffTemplate ("EXP gain
# increase 100%", "Automatic Life recovery at 5%", "Attack speed increase +15"...).
# Item Drop Rate: no existe en OpenMU; lo crea este SQL y lo lee el plugin CashShopBuffs (gancho DropHooks del fork, 0006).
DROP = '5c0e7a3d-41b8-4f6e-9a2c-d7e18b05f36a'
EXP, MASTER_EXP = '1ad454d4-bef9-416e-bc49-82a5b0277fc7', 'e367a231-c8a4-4f92-b553-c665f98db1fc'
EFFECTS = {
    1: ('da08473f-df5b-444d-8651-9edb65797922', 1),     # Attack Speed Any
    3: ('eb098c46-60d4-4ca6-bbd4-5b6270a1407b', 1),     # Base Defense
    4: ('a6c39a5c-295f-415e-a314-5e9f9a748d27', 1),     # Maximum Health
    5: ('17cb8826-0677-4c93-a0c9-c0e3d2da7d73', 1),     # Maximum Mana
    6: (EXP, 0.01),                                     # Experience Rate: +100 % = +1
    7: (DROP, 0.01),                                    # Item Drop Rate: "to 150%" (50) = +0.5
    14: ('dd1e13e4-bffd-45b5-9b91-9080710324b2', 1),    # Physical Base Damage
    15: ('7f4f3646-33a6-40ac-8da6-29a0a0f46016', 1),    # Wizardry Base Damage
    17: ('60868001-6a67-408c-bfdb-320670a9a682', 1),    # Curse Base Damage
    53: ('0a427a13-3708-4125-ba83-a2df7c0753b8', 0.01), # Health Recovery Multiplier: 5 % = 0.05
    54: ('e4ec7913-5004-48fc-acb1-e1764237a251', 0.01), # Mana Recovery Multiplier
    9: ('f59709a3-44b0-4147-aaeb-e90cec251641', 1),     # Total Strength (Elixir of Strength: "Strength Status +50")
    10: ('364f1207-00f8-485b-9f2c-74e04cb78c73', 1),    # Total Agility
    11: ('6a0076e4-69dc-42e7-a92b-c8711392ef82', 1),    # Total Vitality (Elixir of Health)
    12: ('12956b45-007c-453a-ae1f-36475b8cebbf', 1),    # Total Energy
    13: ('35e04272-63f3-4ebb-8fb5-ef2128ddb9f6', 1),    # Total Leadership (Elixir of Control)
}
# (grupo, numero) -> (numero del buff, "period" o "consume").
ITEMS = {(13, 62): (87, 'period'), (13, 180): (193, 'period'), (13, 181): (194, 'period'), (14, 72): (44, 'period'),
         (14, 73): (45, 'period'), (14, 74): (46, 'period'), (14, 75): (47, 'period'), (14, 76): (48, 'period'),
         (14, 77): (49, 'period'), (14, 140): (121, 'period'), (14, 224): (195, 'consume'),
         (13, 44): (30, 'period'), (13, 63): (88, 'period'), (13, 94): (102, 'period'),
         (14, 78): (50, 'elixir'), (14, 79): (51, 'elixir'), (14, 80): (52, 'elixir'), (14, 81): (53, 'elixir'), (14, 82): (54, 'elixir')}

buffs = {int(b['ID']): b for b in map(attrs, re.findall(r'<Buff ([^>]+)/>', rd('BuffTemplate.xml')))}
items = {}
for cat, body in re.findall(r'<Category Index="(\d+)"[^>]*>(.*?)</Category>', rd('Item/ItemList.xml'), re.S):
    for a in re.findall(r'<Item ([^>]+)/>', body):
        v = attrs(a)
        items[(int(cat), int(v['Index']))] = v
stacks = {(int(v['ItemCat']), int(v['ItemIndex'])): int(v['MaxStack']) for v in map(attrs, re.findall(r'<Item ([^>]+)/>', rd('Item/ItemStack.xml')))}
q = lambda s: "'" + s.replace("'", "''") + "'"
b = lambda s: 'true' if s == '1' else 'false'

sql = ['-- Objetos de buff de la In-Game Shop del S19 (ops/faseS/gen_cash_items.py); deshacer con cash_items_s19_undo.sql.', 'begin;',
       ]
if not only:
    sql.append(f'insert into config."AttributeDefinition" ("Id", "GameConfigurationId", "Designation", "Description") select {q(DROP)}, c."Id", '
               f"'Item Drop Rate', 'Season 19 item drop rate increase (fork DropHooks)' from config.\"GameConfiguration\" c "
               f'where not exists (select 1 from config."AttributeDefinition" where "Id" = {q(DROP)});')
undo = ['-- Deshace cash_items_s19.sql (antes, deshacer y volver a aplicar cashshop_s19.sql sin estos objetos).', 'begin;']
for (g, n), (number, use) in ITEMS.items():
    if only and only not in (use, f'{g}/{n}'):
        continue
    buff, it = buffs[number], items[(g, n)]
    assert int(buff['ItemCat']) == g and int(buff['ItemIndex']) == n, (g, n)
    eff = f"gen_cash_eff_{number}"
    sql.append(f"-- {it['Name']}: {buff['Description']}")
    sql.append(f"""with d as (insert into config."PowerUpDefinitionValue" ("Id", "Value", "AggregateType") values (gen_random_uuid(), {int(buff['Duration']) or 1800}, 0) returning "Id")
insert into config."MagicEffectDefinition" ("Id", "DurationId", "GameConfigurationId", "Number", "Name", "SubType", "InformObservers", "StopByDeath", "SendDuration", "DurationDependsOnTargetLevel", "MonsterTargetLevelDivisor", "PlayerTargetLevelDivisor")
select gen_random_uuid(), d."Id", c."Id", {number}, {q(buff['Name'])}, {number if use == 'elixir' else int(buff['Group'])}, true, false, true, false, 0, 0 from d, config."GameConfiguration" c;""")
    for i in (1, 2):
        code, value = int(buff[f'Effect{i}']), float(buff[f'Value{i}'])
        if code == 0:
            continue
        attr, factor = EFFECTS[code]
        if code == 6 and 'Master Level' in buff['Description']:
            attr = MASTER_EXP
        sql.append(f"""with v as (insert into config."PowerUpDefinitionValue" ("Id", "Value", "AggregateType") values (gen_random_uuid(), {value * factor:g}, 0) returning "Id")
insert into config."PowerUpDefinition" ("Id", "TargetAttributeId", "BoostId", "MagicEffectDefinitionId") select gen_random_uuid(), '{attr}', v."Id", m."Id" from v, config."MagicEffectDefinition" m where m."Number" = {number};""")
    consume = f'(select "Id" from config."MagicEffectDefinition" where "Number" = {number})' if use == 'consume' else 'null'
    sql.append(f"""insert into config."ItemDefinition" ("Id", "ConsumeEffectId", "GameConfigurationId", "Number", "Width", "Height", "DropsFromMonsters", "IsAmmunition", "IsBoundToCharacter", "Name", "DropLevel", "MaximumItemLevel", "Durability", "Group", "Value", "MaximumSockets", "StorageLimitPerCharacter", "IsQuestItem", "IsDroppable", "IsPersonalStoreSellable", "IsRepairable", "IsSellableToNpc", "IsStorable", "IsTradable", "IntroducedIn", "IsActive", "ExcellentBonus", "ExcellentRaisesLevel")
select gen_random_uuid(), {consume}, c."Id", {n}, {it['Width']}, {it['Height']}, false, false, false, {q(it['Name'])}, 0, 0, {stacks.get((g, n), 1) if use in ('consume', 'elixir') else 1}, {g}, 0, 0, 0, false, {b(it.get('Dump', '0'))}, {b(it.get('PersonalStore', '0'))}, false, {b(it.get('SellToNPC', '0'))}, {b(it.get('StoreWarehouse', '0'))}, {b(it.get('Transaction', '0'))}, 0, true, 0, false
from config."GameConfiguration" c where not exists (select 1 from config."ItemDefinition" where "Group" = {g} and "Number" = {n});""")
    undo.append(f'delete from config."ItemDefinition" where "Group" = {g} and "Number" = {n};')
    undo.append(f'delete from config."PowerUpDefinition" where "MagicEffectDefinitionId" = (select "Id" from config."MagicEffectDefinition" where "Number" = {number});')
    undo.append(f'delete from config."MagicEffectDefinition" where "Number" = {number};')
sql.append('commit;')
if not only:
    undo.append(f'delete from config."AttributeDefinition" where "Id" = {q(DROP)};')
undo.append('commit;')
open(f'{out}/cash_items_s19{suffix}.sql', 'w').write('\n'.join(sql) + '\n')
open(f'{out}/cash_items_s19{suffix}_undo.sql', 'w').write('\n'.join(undo) + '\n')
print('ok', len(ITEMS), 'objetos')
