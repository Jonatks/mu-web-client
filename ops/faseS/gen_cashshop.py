# Fase 2f: el catalogo de la In-Game Shop del S19 en OpenMU, desde el script del cliente S19
# (Data/InGameShopScript/000.0000.000/IBS*.txt), que es lo que el cliente muestra y cuyos numeros pide.
#   python3 ops/faseS/gen_cashshop.py <carpeta del script> <salida> <Data/CashShop del servidor S19>
# Escribe cashshop_s19.sql y cashshop_s19_undo.sql. Reglas de OpenMU (su docs/CashShop.md, "Catalog initialization"): un
# paquete por PackageProductSeq; IsForSale de 182, IsGiftable de 184, IsBundle con la lista de precios vacia; productos
# de la lista de precios (o la secuencia de producto con precio 0 si hay una sola opcion); cantidad de la propiedad 7 y
# duracion (segundos) de la 10. El S19 no trae CashType: sus paquetes van con WCoin (C) (CoinType 0). El objeto sale de
# ItemDefinition por grupo y numero; sin objeto, o con duracion (OpenMU no entrega lo que vence), el paquete no se vende.
# Del CashShopProduct.xml del servidor S19 (ProductID, Option = producto, opcion de precio) sale el nivel; un producto
# con opciones tampoco se vende (el catalogo de OpenMU no las guarda), salvo los Horn of Fenrir de Destroy, Protect e
# Illusion (solo ItemExl): su opcion la pone el plugin FenrirDelivery. La propiedad 7 es el ItemDur del XML: cantidad en
# joyas y apilables, durabilidad en lo que se equipa (el Horn of Fenrir trae 255), que va de a 1.
import re, sys

src, out, server = sys.argv[1], sys.argv[2], sys.argv[3]
xml = open(f'{server}/CashShopProduct.xml', encoding='utf-8-sig').read()
extra = {(int(r['ProductID']), int(r['Option'])): r for r in (dict(re.findall(r'(\w+)="([^"]*)"', a)) for a in re.findall(r'<Product ([^>]+)/>', xml))}
OPTIONS = ('ItemSkill', 'ItemLuck', 'ItemOption', 'ItemExl', 'ItemAncient', 'Socket1', 'extraexelent')
read = lambda name: [l.split('@') for l in open(f'{src}/{name}', encoding='cp949').read().splitlines() if l.strip()]
pkgs, prods = read('IBSPackage.txt'), read('IBSProduct.txt')
q = lambda s: "'" + s.replace("'", "''") + "'"
lst = lambda s: [int(x) for x in s.split('|') if x]

seen, lines = set(), []
for f in pkgs:
    seq = int(f[2])
    if seq in seen:
        continue
    seen.add(seq)
    products, prices = lst(f[19]), lst(f[23])
    own = [p for p in prods if int(p[0]) in products]
    # Opciones: (secuencia de precio, lineas de producto). Una sola opcion: sus lineas llevan precio 0.
    options = [(0, own)] if len(prices) <= 1 else [(ps, [p for p in own if int(p[6]) == ps]) for ps in prices]
    rows = []
    for ps, ls in options:
        if not ls:
            continue
        code = int(ls[0][13])
        qty = next((int(p[3]) for p in ls if p[14] == '7'), 1)
        secs = next((int(p[3]) for p in ls if p[14] == '10'), 0)
        x = extra.get((int(ls[0][0]), ps), {})
        opts = [k for k in OPTIONS if x.get(k, '0') != '0']
        fenrir = (code >> 9, code & 511) == (13, 37) and opts == ['ItemExl']
        rows.append((int(ls[0][0]), ps, int(ls[0][5]), code >> 9, code & 511, qty, secs, int(x.get('ItemLevel', 0)), bool(opts) and not fenrir))
    lines.append((seq, f[3], int(f[5]), f[8] == '182', f[9] == '184', not prices, rows))

sql = ['-- In-Game Shop del S19 (ops/faseS/gen_cashshop.py). Respaldo en mu_plugins.cashshop_*_bak; deshacer con cashshop_s19_undo.sql.',
       'begin;',
       'create schema if not exists mu_plugins;',
       'drop table if exists mu_plugins.cashshop_package_bak, mu_plugins.cashshop_product_bak, mu_plugins.cashshop_config_bak;',
       'create table mu_plugins.cashshop_config_bak as select * from config."CashShopConfiguration";',
       'create table mu_plugins.cashshop_package_bak as select * from config."CashShopPackage";',
       'create table mu_plugins.cashshop_product_bak as select * from config."CashShopProduct";',
       'delete from config."CashShopProduct";',
       'delete from config."CashShopPackage";',
       'update config."CashShopConfiguration" set "ScriptSaleZone" = 0, "ScriptYear" = 0, "ScriptYearId" = 0, "BannerSaleZone" = 583, "BannerYear" = 2014, "BannerYearId" = 1;']
for seq, name, price, sale, gift, bundle, rows in lines:
    sql.append(f'insert into config."CashShopPackage" ("Id", "CashShopConfigurationId", "PackageSequence", "Name", "Price", "CoinType", "IsForSale", "IsGiftable", "IsBundle") '
               f'select gen_random_uuid(), c."Id", {seq}, {q(name)}, {price}, 0, {str(sale).lower()}, {str(gift).lower()}, {str(bundle).lower()} from config."CashShopConfiguration" c;')
    for pseq, ps, pprice, group, number, qty, secs, level, options in rows:
        sql.append(f'insert into config."CashShopProduct" ("Id", "ItemDefinitionId", "CashShopPackageId", "ProductSequence", "PriceSequence", "Price", "ItemLevel", "Quantity", "Duration") '
                   f'select gen_random_uuid(), (select d."Id" from config."ItemDefinition" d where d."Group" = {group} and d."Number" = {number} limit 1), p."Id", {pseq}, {ps}, {pprice}, {level}, {qty}, interval \'{secs} seconds\' '
                   f'from config."CashShopPackage" p where p."PackageSequence" = {seq};')
    if any(r[-1] for r in rows):
        sql.append(f'update config."CashShopPackage" set "IsForSale" = false where "PackageSequence" = {seq};')
# No se vende lo que OpenMU no puede entregar: sin objeto, o con vencimiento salvo los sellos y pergaminos que entrega el
# plugin CashShopBuffs (los de periodo de gen_cash_items.py) y las mascotas de CashShopPeriodItems.
PERIOD = ('(13, 62), (13, 180), (13, 181), (14, 72), (14, 73), (14, 74), (14, 75), (14, 76), (14, 77), (14, 140), (13, 44), (13, 63), (13, 94),'
          ' (13, 64), (13, 65), (13, 80), (13, 123)')
sql.append('update config."CashShopPackage" p set "IsForSale" = false where exists (select 1 from config."CashShopProduct" r '
           'left join config."ItemDefinition" d on d."Id" = r."ItemDefinitionId" where r."CashShopPackageId" = p."Id" and (d."Id" is null '
           f'or (r."Duration" > interval \'0\' and (d."Group", d."Number") not in ({PERIOD}))));')
sql.append('update config."CashShopProduct" r set "Quantity" = 1 from config."ItemDefinition" d where d."Id" = r."ItemDefinitionId" and d."ItemSlotId" is not null;')
sql.append('commit;')
open(f'{out}/cashshop_s19.sql', 'w').write('\n'.join(sql) + '\n')
open(f'{out}/cashshop_s19_undo.sql', 'w').write('\n'.join([
    '-- Deshace cashshop_s19.sql: vuelve el catalogo de antes desde los respaldos.', 'begin;',
    'delete from config."CashShopProduct";', 'delete from config."CashShopPackage";',
    'insert into config."CashShopPackage" select * from mu_plugins.cashshop_package_bak;',
    'insert into config."CashShopProduct" select * from mu_plugins.cashshop_product_bak;',
    'update config."CashShopConfiguration" c set "ScriptSaleZone" = b."ScriptSaleZone", "ScriptYear" = b."ScriptYear", "ScriptYearId" = b."ScriptYearId", '
    '"BannerSaleZone" = b."BannerSaleZone", "BannerYear" = b."BannerYear", "BannerYearId" = b."BannerYearId" from mu_plugins.cashshop_config_bak b where b."Id" = c."Id";',
    'commit;']) + '\n')
print('ok', len(lines), 'paquetes,', sum(len(r) for *_, r in lines), 'productos')
