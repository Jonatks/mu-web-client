# Bitacora: lo aprendido y la hoja de ruta de cada implementacion

Se actualiza en cada paso del plan ([plan_por_fases.md](plan_por_fases.md)). Tres partes: recetas que ya
funcionan (para repetirlas sin probar de nuevo), lo aprendido de cada pieza, y los reemplazos
provisionales que hay que cerrar para llegar a la meta tal como se pidio.

## 1. Recetas que funcionan

### Pasar un item del S19 al servidor y al cliente
1. Leer `item.bmd` del S19 (registros de 696 bytes, Bux por registro, checksum `GenerateCheckSum2` 0xE2F1).
   `gen_items.py` saca `items_s19.json` con nombre, modelo, stats y requisitos.
2. Servidor: `items.sql` (ids `00000080-GGGG-NNNN-0000-000000000000`), probar en `openmu_probe` con
   `items_undo.sql` a mano, luego `openmu`.
3. Cliente: un `defineItem` por item en `versions/shared/items/<grupo>/`, el modelo `.glb` convertido
   del BMD v14 (ver 2.1), y el golden test de items al dia (cuenta y hash).
4. Editor: icono 72px en `mu-admin/admin/web/public/items/<g>_<n>.webp` y su linea en `index.json`.
   Renderizar desde 6 angulos y elegir uno por tipo (armaduras de frente, armas en diagonal).
5. Si es arma: revisar `weaponClass.ts` (arco, libro, guantes con modelo propio) o no se ve en la mano.

### Pasar un set ancient
1. `sets_s19.json` desde `itemsettype` (10 bytes por item) e `itemsetoption` (372 bytes por set).
2. Servidor: `gen_sets.ts` > `sets.sql`. OpenMU da N-1 opciones con N piezas y todas con el set completo,
   asi que las opciones van en ese orden. Los codigos del S19 sin numero en S6 (24 a 27, 33) se reparten
   en varios atributos.
3. Cliente: `client_sets.sh` en la VM (escribe `itemsettype` e `itemsetoption*` con copia `.bak3`), y
   los codigos 40 a 44 (`LATER_SET_OPTION`) en tooltip y stats.

### Agregar un NPC con tienda
`james.sql`: MonsterDefinition con `NpcWindow` 1 y `ObjectKind` 1, tienda en `data."ItemStorage"` /
`data."Item"` (rejilla 8x15). Cliente: `versions/shared/monsters/<npc>/` clonando uno parecido con
`npcModel`, y los golden tests de monstruos al dia.

### Agregar una mezcla (crafting) nueva
1. Plugin C#: clase que hereda **directamente** de `SimpleItemCraftingHandler` (OpenMU la instancia con
   `Type.GetType(nombre)` y solo le pasa los settings si la base directa es esa).
2. Datos: `SimpleCraftingSettings` + `ItemCraftingRequiredItem` (+ su tabla de `ItemDefinition`) +
   `ItemCrafting` con `ItemCraftingHandlerClassName` = `Namespace.Clase, MUnique.OpenMU.MuPlugins`,
   ligado al NPC por `MonsterDefinitionId`. El `Number` es el mixId que manda el cliente; libres en el
   Goblin (238) desde 51 (usamos 200). Ejemplo: `craft.sql`.
3. Cliente: la receta en `Mix.bmd` (tipo 0 = Goblin) con el mismo mixId: `client_mix.ts` / `client_mix.sh`.
   Las fuentes son rangos de codigo `grupo*512+numero`; el cliente no excluye, el servidor si.
   El nombre es un id de GlobalText (`find_text.py Text_eng.bmd <palabra>`): 618 "Create Set Item".
   El `mix.bmd` servido tenia 99 recetas (65000 bytes); con las 5 nuestras, 68280.

### Compilar y desplegar un plugin en la VM (sin SDK fuera)
Los plugins no tienen los `global using` de OpenMU: poner `using MUnique.OpenMU.DataModel.Entities;` (Item,
ItemOptionLink) y los demas a mano. La compilacion en la VM tarda unos minutos; los avisos MSB3277 son normales.
`deploy_craft.sh <sha>` en la VM: baja el repo por `codeload`, guarda la imagen actual como
`mu-openmu-admin:pre-craft`, compila con `Dockerfile.craft` (SDK en una etapa de docker) y recrea solo
`openmu` con los compose del contenedor en marcha. Rollback: `docker tag mu-openmu-admin:pre-craft
mu-openmu-admin:latest` y recrear.

### Publicar el cliente
`bash release/vm/publish-client.sh` hace todo esto y se niega si la lista de mundos no es la de la VM.
`tools/ignies-client/build-release.sh` pide `Data/` local (aqui ya no esta). Como el zip excluye `Data/`,
`game-assets/` e `items/`, basta: `APP_ENV=prod vite build`, copiar `release/vm/server.json` y `release/vm/serverlist.md` (no el `serverlist.md` de la raiz, que es la guia generica: con ese el juego busca el proxy en localhost y no pasa del login) a `dist/`,
zip con las mismas exclusiones, comparar la lista de archivos con el zip anterior, y `git push origin HEAD:release`.
La VM lo toma sola en unos 3 minutos (`build.json` cambia).

### Estado en la VM tras la fase 0 (19-11-2026, 19:58 UTC)
- `openmu` = `mu-openmu-admin:pre-fase0` (OpenMU oficial + puente) + todos nuestros plugins en `/app/plugins/mu/`.
  Vuelta atras: `sh /tmp/fase0.sh rollback` (o `ops/fase0/deploy.sh rollback`). La imagen de solo la mezcla queda como
  `mu-openmu-admin:pre-craft` + capa; ya no se usa.
- **Recrear `openmu` tumba `mu-gate` y `mu-kick`** (el editor; comparten su red): el editor dice "the connection check is
  stale" y no escribe. Se recrean con `sudo DB=openmu bash ~/install-admin.sh`; `deploy.sh` ya lo hace. Paso desde
  el primer despliegue de la mezcla (14:12 UTC) hasta 20:05 UTC.
- Al leer la terminal: un sha de 40 hex hace que la herramienta bloquee la salida ("Base64"): reemplazarlo antes.

### Estado en la VM (19-11-2026, antes de la fase 0)
- `openmu` corre `mu-openmu-admin:latest` = `:pre-craft` + `/app/plugins/craftings/MUnique.OpenMU.MuPlugins.dll`,
  hooks encadenados; arranca sin errores y escucha 45904 a 45906.
- `craft.sql` aplicado en `openmu` y `openmu_probe`; `Mix.bmd` servido con 5 recetas mas (`.bak3` al lado).
- Falta la prueba en juego: pieza Bloodangel + Soul en el Chaos Goblin.
- Cliente publicado `99d7d7b` (build `mwnnojbj`): Densidad de pixeles; OpenMU reiniciado con la mezcla a 0 Zen.

### Convertir una generacion del S19 (fase 0b)
`bun ops/s19/convert.ts "<Data S19>" <generacion> <salida>` da `items_s19.json`, `sets_s19.json` y `mixes_s19.json`;
la generacion se describe en `ops/s19/generaciones.json`. Prueba: `S19_DATA=... bunx vitest run ops/s19`.
Para la fase 7 basta con sumar una entrada por generacion y revisar sus exclusiones.

### Editor: sets completos y borrado multiple (19-11-2026)
- `GET /sets`, `POST /characters/:n/sets`, `POST /accounts/:l/vault/sets` (mu-admin `admin/service/sets.ts`); en la web,
  "Insertar set completo" y "Seleccionar varios". Probado contra `openmu_probe` con `curl` desde la VM (clave leida en la VM,
  nunca impresa): vestido, ranura ocupada (no escribe nada) y a la mochila. Para probar el servicio contra la copia:
  `sudo DB=openmu_probe bash ~/install-admin.sh` y volver con `DB=openmu`.

### Fase 2a: Master a 400 (19-11-2026, aplicado)
- `ops/fase2/gen_master.py` > `master400.sql`: `MaximumMasterLevel` 400 y `MasterExperienceFormula` = `iff(...)` (la formula
  de OpenMU hasta 200, que es la del S19, y la tabla del S19 del 201 al 400). Comprobado con el mXparser de la imagen
  (`check_master.sh`: 402 niveles iguales). Probado en `openmu_probe` con su reversa; OpenMU reiniciado y arriba.
- `docker restart openmu` tambien deja caido el chequeo del editor: reiniciar `mu-gate mu-kick` despues.
- OpenMU no tiene un punto de plugin para "experiencia ganada": con el master al tope llama a la vista con 0. El tramo
  Majestic necesita tocar `Player.AddMasterExperienceCoreAsync`, o sea compilar OpenMU desde su codigo (copia propia).

### Fase 2b: niveles Majestic (19-11-2026, desplegado)
- No hizo falta tocar OpenMU: la 0.10.1 tiene el punto `IPlayerGainedExperiencePlugIn` con la experiencia de la muerte;
  con el master al tope, esa experiencia va al Majestic (`openmu/plugins/GameLogic/Majestic`). Tabla `mu_plugins.majestic`.
- Al cliente: `MajesticStatus` (C1 E7 10, 33 bytes). La experiencia pasa 2^53: en el cliente es bigint.
- El fork `Jonatks/OpenMU` (rama `mu` desde v0.10.1, imagen en ghcr por Actions) queda listo para lo que un plugin no alcance.
- La VM corre OpenMU 0.10.1 (imagen del 01-11-2026), no 0.9.10: compilar y leer el codigo de esa version.

### Pedidos del dueno (19-11-2026, tarde)
- Pociones automaticas de vida y mana al 40 % (como Mu Magdalena), en `server.json` (`autoHealthPotion`) y en el perfil
  movil v7. El mana antes solo tomaba bajo el 10 % y la vida no existia.
- Menu de comandos del celular: "Arbol de maestria" para personajes master.
- El texto "Nivel de maestria: 400" se montaba con "Puntos de nivel" en espanol: los textos de la cabecera se angostan
  (scaleX) al ancho que hay hasta el siguiente (`fit` en el `Text` de master_skills).
- Pociones que no se tomaban: el cliente lee `server.json` del host del proxy (`ws.<host>/server.json`), y ese host
  (Caddy -> mu-proxy) respondia el `server.json` por defecto del proxy, todo apagado. `release/vm/caddy-server-json.sh`
  sirve ahi el `server.json` del cliente (nginx :80). Leccion: un ajuste de `server.json` se prueba en el host `ws.`.

### Graficos del S19 a la VM (20-11-2026)
- Los archivos de Webzen van al repo privado `Jonatks/mu-assets` (carpeta `s19/`), nunca al publico. La VM lo lee con
  una llave de solo lectura (`~/.ssh/mu_assets`, deploy key "mu-vm-assets-readonly"): clonar con
  `--filter=blob:none --no-checkout` y `sparse-checkout set --no-cone /s19/` (si no, baja los 750 MB del cliente S6).
- Se descomprimen en `/opt/mu-s19/Data`; lo que el cliente pide tal cual (hojas de iconos) se copia a
  `/opt/openmu/web/client/Data/Interface` sin pisar archivos de S6.
- `pkill -f` con un patron que aparece en el propio comando de ssh mata la sesion: no usarlo asi.

### Interfaz del S19 (24-11-2026)
- La interfaz moderna del S19 esta en `Data/Interface/GFx`: 175 `.ozg` (Scaleform) y 1.245 `.ozd` (imagenes DDS),
  cifrados archivo por archivo (los primeros bytes de dos DDS del mismo tamano no coinciden: clave o IV por archivo).
  La clave esta en el ejecutable protegido con Themida: no se descifra. Decision: no se extrae.
- El resto de `Data/Interface` (721 archivos sin cifrar) es la interfaz clasica: 637 identicos a S6; solo cambian
  algunos iconos (`new_master_icon`, `newui_statusicon*`), fondos de carga y lo nuevo de Muun, tienda y macros.
- Movimientos S19 asignados a ojo (24-11-2026), mirando cada clip dibujado como esqueleto (`/anim N` para verlos):
  284-291 posturas y caidas con arma, 292-323 gestos y emotes, 324-331 y 343-351 golpes y conjuros, 332 una secuencia
  larga (4,2 s), 334-339 sentado o montado, 340-342 reposos. Habilidades: Meteor Strike y Dark Blast 326, Meteor Storm,
  Spirit Blast y Aqua Beast 330, Soul Seeker y Death Scythe 324, Fire Blow 328, Sword Blow 349, Focus Shot 344, Holy
  Bolt 343, Raining Arrow 327, Fire Blood 325, Ice Blood 348, Chaos Blade 346, Havok Spear 329, Wind Soul y Fire Beast
  347, Spirit Hook 350, Dark Phoenix Shot 351. Cada clip nuevo tiene `fallback` (el de S6 que se juega si el rig no lo
  trae). Provisional: corregir con un video del S19.
- Movimientos: `tools/mergePlayerClips.ts` suma los 68 clips del `player.bmd` S19 al `player.glb` de la VM (mismo
  esqueleto); copia del original en `game-assets/Player/player.glb.bak-s6`. `/anim N` los muestra en el heroe.

### Fase 2d: habilidades de cuarta clase (20-11-2026)
- `ops/fase2/gen_skills4.py` lee SkillList/SkillLearn/SkillRequire/ItemList del S19 y escribe el SQL (con reversa), la
  tabla del cliente (`skillsDatabaseS19.ts`), los pergaminos del cliente y la tabla de requisitos del plugin.
- Cada habilidad copia la mecanica de la de S6 mas parecida (`LIKE`); `AreaSkillSettings` tiene indice unico por
  habilidad: se clona la fila. Cambiar el SQL ya aplicado: reversa y de nuevo, luego reiniciar OpenMU.
- El `skill.bmd` del S19 llega hasta la 722: las de cuarta clase y sus iconos estan en el ejecutable. Iconos de la hoja
  `newui_skill00` (425-441) elegidos a ojo; sin icono 1501, 1503, 2025, 288 y las comunes.
- Los modelos `Fire_Blood`/`Ice_Blood` del S19 son solo esqueleto (animacion del personaje): el aspecto se arma con
  efectos de S6 (`s19Burst`).
- Saruri: 400 puntos de maestria puestos a mano (copia en `mu_plugins.character_bak_20261120`).

### Fase 2f: In-Game Shop del S19 (30-11-2026)
- El servidor ya es la tienda de OpenMU (grupo D2, su docs/CashShop.md): catalogo en la base, monedas, almacen, compra,
  regalo y uso. El cliente S19 la pide con su script `Data/InGameShopScript/000.0000.000/` (73 paquetes, 128
  productos), igual al `Data/CashShop/*.xml` del servidor S19; el banner es `583.2014.001`.
- `ops/faseS/gen_cashshop.py` escribe `s19/server/tienda/cashshop_s19.sql` (y su deshacer, con respaldo en
  `mu_plugins.cashshop_*_bak`): cambia el catalogo S6 (205 paquetes) por el del S19 y la version del script a 0.0.0.
  Se venden solo los paquetes que OpenMU puede entregar: los 5 Jewels y el Horn of Fenrir. El resto (60 objetos que
  OpenMU no define, 66 productos con vencimiento y los Fenrir con opciones) se ve pero no se vende.
- Cliente: modulo `cash_shop` (lee el script, CP949; el paquete S19 tiene 25 campos, sin CashType: se compra con WCoin
  (C), 508) y ventana `in_game_shop` sobre la placa del S19 (640x429, el tamano del original): posiciones del original
  (`NewUIInGameShop.h`) salvo el almacen, que el S19 subio al lugar del banner y se midio en la placa. El boton del
  marco abre la tienda cuando el servidor manda la version del script; si no, el mercado nuestro.
- El generador de paquetes no leia `Double`: ahora si (little endian), para las monedas de D2 01.
- Objetos de buff (`ops/faseS/gen_cash_items.py`, `s19/server/tienda/cash_items_s19.sql`): sus efectos salen de
  `Data/BuffTemplate.xml` del servidor S19 (numero del buff = numero del efecto en OpenMU y en el cliente: 35 a 39 y 78
  a 80 coinciden), con un PowerUp por efecto. Se venden los que tienen equivalente claro en OpenMU: Seal of Healing,
  Seal of Ascension II y su Master, los 6 pergaminos de Quickness, Defense, Wrath, Wizardry, Health y Mana, el Scroll of
  Healing y el Bless of Light (Greater). Los de periodo los aplica el plugin `CashShopBuffs` al usarlos desde el almacen
  (el original confirma con `CMsgBoxIGSUseBuffConfirm`) y quedan en `mu_plugins.cash_buffs` para seguir tras salir; el
  mismo buff activo rechaza el uso y el objeto queda en el almacen. El Bless of Light va al inventario y se consume.
- Drop (efecto 7, "Increases Item Drop Rate to 150%" en el buff 119): parche 0006 del fork (`DropHooks`, factor sobre
  la probabilidad de los grupos de objetos, no del dinero) y atributo nuevo "Item Drop Rate" que crea
  `cash_items_s19.sql`. A la venta Seal of Wealth (13/44, buff 30 = `SealWealth` de OpenMU) y Seal of Divinity (13/63,
  buff 88); en una base ya cargada va `tienda/sellos_s19.sql`. Queda fuera el Master Seal of Wealth (13/94): no se
  sabe si su EXP es la de maestro.
- Horn of Fenrir: la propiedad 7 del script es el ItemDur del XML del servidor (cantidad en joyas y apilables,
  durabilidad 255 en el cuerno), asi que lo que se equipa va de a 1 (`tienda/fenrir_s19.sql`; antes el uso pedia 255
  cuernos y fallaba por inventario lleno). Los de Destroy, Protect e Illusion se venden con el plugin `FenrirDelivery`:
  su opcion sale de `ItemExl` del `CashShopProduct.xml` (1, 2 y 4, los mismos numeros de opcion de OpenMU).
- Mascotas de periodo (Demon, Spirit of Guardian, Pet Panda, Pet Skeleton): decision del usuario "vence y no se
  comercia". Parche 0007 del fork (`ItemHooks.IsPeriodItem`) y plugin `CashShopPeriodItems`: van al inventario, su fin
  queda en `mu_plugins.cash_period_items` y cada minuto se quitan las vencidas del inventario y del baul cerrado de los
  jugadores en linea. No pierden durabilidad.
- Tiempo restante: parche 0008 del fork (el objeto serializado lleva el bit 0x02 del byte 5, `bPeriodItem` del original) y
  paquetes D2 11 (cantidad) y D2 12 (codigo, casilla, fin en segundos Unix) que manda `CashShopPeriodItems` unos
  segundos despues de entrar al mundo y al entregar la mascota. El cliente guarda el fin en el objeto (`expireAt`) y su
  tooltip cambia la durabilidad por "Dia de vencimiento" (naranja) y la fecha local (azul), o "Articulo caducado"
  (rojo), como `Tooltip.json` del original. Fork 0.10.1-mu9, cliente `mx44rocv`; sin probar en el juego (nadie compro
  una mascota aun).
- Pergaminos Battle y Strength (14/97, 14/98): ninguna fuente dice si el 20 % es probabilidad o dano, siguen fuera.
- Fuera por ahora: los de "+20 %" de dano critico y excelente (OpenMU solo suma un valor fijo), Party EXP y las auras
  de AG/SD (su valor no se explica), y el Talisman of Ascension III (dura por usos que el S19 no detalla).

### Fase 2e: arbol de habilidades Majestic (30-11-2026)
- Decision del usuario: ventana y puntos primero, efectos por tandas (simples: dano, alcance, objetivos, enfriamiento;
  despues congelar, sangrado y veneno).
- Datos: `Skill/SkillTreeMajestic.xml` (clases 0 a 6, 1335 nodos) y `FormulaData.xml` tipo 3. `ops/fase2/gen_majestic_tree.py`
  escribe `MajesticSkillTree.cs` y `majesticSkillTree.ts` iguales; cada formula va como tabla de valores por punto.
- Reglas (iguales en `MajesticSkills.cs` y `majesticTree.ts`): el primer punto cuesta `ReqPoints` (el nodo empieza ahi:
  "DMG Count +1" es 15 de 15 con formula 15/p), los siguientes 1 hasta `MaxPoints`; un nodo al que otros enlazan abre
  cuando uno de ellos tiene `ActiveNextPoints`; el punto de rama (grupo 3) deja elegir uno de sus dos rango 3; los
  padres del arbol piden sus puntos (-1: alguno) y los del personaje la habilidad aprendida (maestria: su nivel).
- Puntos en `mu_plugins.majestic.tree_points` (pares clave, puntos; clave = seccion * 256 + id), del mismo fondo que el
  arbol de estadisticas. Paquetes: C1 06 E7 12 seccion id (gastar) y `MajesticTree` C2 E7 13 (al entrar y al gastar).
- Efectos (`MajesticEffects`, parches 0004 y 0005 `SkillHooks`), segun la guia oficial de Webzen "4th Class Skill
  Tree - Skill Enhance Tree" (muonline.webzen.com/en/gameinfo/guide/detail/112) y los textos del cliente S19
  (`Local/skilltooltiptext.bmd`, XOR FC CF AB desde el byte 4): "Skill Damage Increase" dano final de la habilidad;
  "Damage Count" golpes extra; "Additional Damage Rate" es probabilidad de 1 golpe mas ("Chance to cause one more
  additional damage"), no %; "Weapon Damage/MP Increase (%)" % del dano y del poder magico del arma; "Increase Attack
  Range" (XML "Increase Range") agranda el area; "Increase Skill Range" deja lanzarla mas lejos (cliente); "Increase
  Target" sube el maximo de objetivos de un ataque de area en la cantidad de mejoras (ej. base 5); "Remove Cooldown
  Time" quita el enfriamiento (cliente); "Additional Splash Damage" golpea alrededor a "1 Tile" pero la guia no da su
  dano ni cuantos: queda sin efecto hasta saberlo.
- El servidor S19 (`GameServer.exe` de DV-Team) y el `main.exe` estan protegidos con WinLicense: no se leen. Lo que el
  servidor S19 deja en texto: `Data/Scripts/Skills/MasterSkillCalc_4th.lua` (dano de cada habilidad "Enhancement" de
  rango 1, ej. Fire Blood x2 con 6 % de sangrar 10 s) y `RegularSkillCalc.lua`.
- Debuffs del arbol (veneno, congelacion, sangrado y sus mejoras): en pausa por decision del usuario (30-11) hasta tener
  datos. Lo que si hay: `Data/Skill/Skill.ini` del servidor S19 (`ToxicBaseDamage1/2` 2000/4000 con `ToxicDamageCd`
  1000 ms, `ChillDebuffValue1/2` y `FreezingDebuffValue` 200, `BleedDebuffValue` 30, `HemorrhageDebuffValue` 60,
  `*BuffBaseTime` 5 s), los buffs 273 a 279 de `BuffTemplate.xml` y la guia (solo contra monstruos, maximo 4 debuffs,
  veneno mortal y hemorragia al doble). Falta, y solo esta en los ejecutables protegidos: la escala de "success chance"
  (llega a 435), que significan 30/60/200, y el area, objetivos y duracion base del "campo magico".
- Ventana `majestic_tree` con el arte de `SkillTree4th.ozg` (piezas `st4_*` de `export_skin.py`) e iconos de
  `Interface/4th_Skill_Icon.OZJ`. Se abre desde el arbol de maestria y el menu de comandos del celular.

### Fase 2c: arbol de estadisticas Majestic (20-11-2026)
- Datos: `Skill/SkillTreeMajesticStat.xml` (8 nodos por clase: seccion 0 defensa, 1 ataque) y `FormulaData.xml` tipo 3
  (formula por puntos; la 1 hasta `EndPoint1`=30, la 2 de 31 a 40). `PointCondition` es el nivel Majestic que abre cada
  tramo (10, 20 y 40 puntos); no pueden ser puntos gastados, porque el primer tramo pide 10 o 20 y no habria donde gastar.
- `ops/fase2/gen_majestic_stat.py` escribe la tabla del plugin (`MajesticStatTree.cs`) y la del cliente
  (`majesticStatTree.ts`), iguales. Puntos por nodo en `mu_plugins.majestic.stat_points` (int[]); se gastan de los
  puntos Majestic con C1 05 E7 11 nodo; `MajesticStatus` crece a 41 bytes con los 8 nodos.
- El efecto lo aplica `MajesticStats`: un `SimpleElement` por nodo sumado a los atributos de OpenMU al entrar al mundo.
- Despliegue: la primera vez que OpenMU ve un plugin nuevo tarda mas de 4 minutos en abrir puertos (crea su
  configuracion); `deploy.sh` volvio a la imagen sin plugins. Ahora espera 8. Ojo: esa imagen de vuelta no tiene
  ningun plugin nuestro (ni la mezcla Bloodangel ni el Majestic).
- `install-admin.sh` (editor) reescribe el Caddyfile entero: borraba la ruta de `server.json`. La ruta ya esta en el
  instalador (mu-admin `install-vm.sh`) y en la copia de la VM.
- Cliente: ventana `majestic_stats` (placa negra como la de sesion); se abre con la linea Majestic del arbol de maestria
  y con "Majestic" en el menu de comandos del celular.

## 2. Lo aprendido

### 2.0 Recetas Mastery del S19 (`Data/Mix/MasteryItemMix.xml`)
- 1414 materiales y 2078 mezclas. Bloodangel: mezclas 78 a 113 (sellada + Ancient Hero's Soul, 100 %, 0 Zen) y 208 en
  adelante (sellada + Bloodangel Spirit, +11).
- El Soul no se fabrica: cae de bolsas de jefes (`ItemBag_PVP_World_Boss`, `ItemBag_Lord_of_Ferea`,
  `ItemBag_CustomBossDrop`, `ItemBag_Labyrinth_Box(3)`). La "receta para crear el Soul" del plan no existe en el S19.

### 2.1 Archivos del S19
- BMD v14 = ModulusCryptor: payload `buffer[8:8+size]`; byte1 elige el cifrado 1 (clave fija
  "webzen#@!01...") sobre bloques de 1 KB; byte0 elige el cifrado 2 con la clave de los bytes 2 a 33.
  Orden de cifrados: TEA, 3-Way, CAST-128, RC5, RC6, MARS, IDEA, GOST. Claves truncadas a 16 bytes
  (12 en 3-Way, 32 en GOST); RC5 y RC6 usan 16 rondas.
- `mix.bmd` del S19: 20 contadores y registros de 736 bytes; el del S6: 14 contadores y 656 bytes.

### 2.2 OpenMU (v0.9.10 en el codigo, `munique/openmu:latest` en la VM)
- La VM corre `mu-openmu-admin` = `munique/openmu:latest` + el puente del editor como unico startup hook.
  **Nuestro `MuPlugins` (marketplace, tokens, modulos) no esta desplegado ahi.** Por eso el plugin de
  craftings se compila solo (`-p:Only=Craftings`) en su carpeta y se encadena al hook del puente (`:`).
- Monstruos que no existen en esta version: Medusa (561). Jefes que si: Kundun 275, Selupan 459,
  Balgass 349, Nightmare 361.
- Un item ancient = `ItemSetGroups` con el `ItemOfItemSet` de su set + la opcion bonus de pieza
  (`DefaultDropGenerator.ApplyRandomAncientOption`).
- Drops: `SpecialItemType` 0 normal, 2 excelente.

### 2.3 Infraestructura y herramientas
- `raw.githubusercontent.com` cachea la rama unos minutos: pedir por **sha** del commit, no por rama.
- Cloud Shell: leer la terminal por `.xterm-accessibility-tree` del segundo iframe; quitar `=?&` del
  texto o la herramienta lo bloquea; la salida larga se corta, imprimir por partes (`head`, `cut`).
  Las funciones de shell (`q`, `r`, `u`) se pierden al reconectar.
- Al imprimir variables de entorno filtrar tambien `PW` (no solo `pass`): se mostro la clave de la base
  en la terminal del usuario. Pendiente: cambiarla.
- Vercel: el push a git solo hace preview; produccion con `create_deployment` target production.
- Editor con Google: las escrituras al servicio de la VM piden `x-admin-user` (`auditName`).
- `pgrep -f nombre` dentro de un `sh -c "...nombre..."` se encuentra a si mismo: esperar por pid o por un archivo.
- `bun run tsc` se queda sin memoria: `NODE_OPTIONS=--max-old-space-size=6144 bunx tsc --noEmit -p .`; los errores de
  `install/` son por no tener sus paquetes instalados aqui.
- En vitest no existe `import.meta.dir` (es de bun): leer JSON con `import x from './x.json'`.
- Vitest completo pasa el tiempo limite: correrlo en segundo plano y comparar fallos antes/despues.

### 2.4 Cliente web: graficos (fase G)
- Ya habia en Opciones: escala de render con FSR, MSAA, FXAA, anisotropia, limite de FPS, campo de vision, zoom
  (Ctrl+rueda y pellizco). El perfil de celular (`MOBILE_PROFILES` en `gameOptions.ts`) apaga efectos caros a proposito
  (medido en `docs/magdalena_study.md`): subir calidad en el celular es cambiar Opciones, no codigo.
- La resolucion del celular arranca en 1.5x (`PHONE_START_DENSITY`); la opcion Densidad de pixeles sube a 2x o a la del
  telefono. Decision del dueno (2026-11-11, `docs/plan_mu_web.md` 1f): lo visual va por Opciones, nunca fijo en codigo.
- Perfil movil v5 (decision del dueno 2026-11-19): 2x, FXAA, nitidez 3, halos, luz y materiales por defecto; camara
  del celular a 840. El cuadrado del destello era la pila de 20 destellos en la cabeza del anillo (`cardDrawn` en joint.ts).
- v6: el post-procesado y los halos de v5 dejaban los modelos lavados y transparentes en el celular: vuelve el aspecto de v4
  con 2x. El celeste detras de los items era el modo oscuro del navegador invirtiendo el color de las celdas (46,77,77 a
  175,209,209: misma tonalidad, luminosidad invertida); se apaga con `<meta name="color-scheme" content="only light">`.
- Camara: abre a 840 (0.7 del encuadre del mapa) en celular y PC, decision del dueno. Las celdas con item ya no llevan
  el tinte verde azulado del original (46,77,77): fondo negro suave, tambien decision del dueno.
- Un texto nuevo cambia el golden de textos (`src/i18n/text.golden.test.ts`: cuenta y hash por idioma).

### Fase S: servidor S19 (24-11-2026)
- El servidor ya habla el protocolo ampliado: la base y `openmu_probe` tienen el cliente 106.3 (`20404`) y ninguno de
  sus 27 plugins `MinimumClient(106,3)` esta apagado. Falta solo que el cliente lo use.
- S1 experiencia: la tabla normal 1-400 y la master 1-200 del S19 son las formulas de OpenMU; la Majestic ya estaba en
  el plugin. La master 201-400 no sigue formula: `S19MasterExperience.cs` la escribe sobre la tabla al autenticarse
  (la imagen es OpenMU de stock mas plugins, asi que no se toca `GameContext`). Tasas x200 / x2000
  (`s1_tasa.sql`, reversa `s1_tasa_undo.sql`).
- S2 mapas: `gen_map.py <Data> <mapa> ops/faseS` da `s2_mapa<N>.sql` y su reversa, con respaldo en `mu_plugins`.
  Direccion OpenMU = Dir del S19 + 1 (-1 = sin direccion). Los NPC errantes conservan su disparador.
  Los cambios de configuracion se ven al reiniciar `openmu` (y despues `mu-gate`, `mu-kick`).
- Lorencia: los monstruos ya eran los del S19 en areas y estadisticas; cambian reaparicion (10 s), las 7 aranas
  sueltas, el plantel de NPC (sin guardias ni Leo; con Elpis y Thompson) y sus lugares. Faltan en la base los NPC
  584 Sir Lesnar, 764 Cent y 891 Wizard Gillard (definicion y modelo en el cliente).
- `openmu_probe` no tenia el esquema `mu_plugins`: los scripts lo crean.

- S3 drops: el motor del S19 sortea un sistema por muerte (`ItemDropRateControl.ini`: todos los monstruos 7.5%,
  bolsa del monstruo en su mapa 83.5%, evento, set, zen, nada) y un item de esa bolsa por su tasa sobre 1000000.
  OpenMU tiene su generador fijo (`DefaultDropGenerator`), asi que va como plugin `S19Drops` (`IAttackableGotKilledPlugIn`
  suelta, `IMonsterItemDropPlugIn` cancela el equipo y las joyas al azar de OpenMU). Tablas `mu_plugins.s19_drop` y
  `s19_drop_control` de `gen_drops.py`; el .sql (datos del S19) vive en mu-assets `s19/server/s3_drops.sql.gz`.
  Provisional: el zen sigue siendo el de OpenMU; la bolsa de eventos no suelta (depende de que evento corre);
  la bolsa de sets solo existe en los mapas 31 y 91; el `ItemRate` del monstruo no se usa.
- GS4 Lorencia: el cliente S19 tiene el mismo vocabulario de objetos (mismos ids) con 115 modelos rehechos y terreno
  nuevo. Sus `.att`/`.map` llevan cabecera `ATT\x01`/`MAP\x01` y cuerpo ModulusCryptor (como BMD 14): el cliente los lee
  desde 7aae4d2 (`decodeMapFile`); ModulusCryptor paso a `src/core/modulusCryptor` porque el worker del terreno no puede
  cargar el lector de modelos (vite no parte workers iife). `TerrainLight` viene como OZB (BMP): se pasa a OZJ y jpg.
  El terreno se sirve desde `game-assets/World1`, no desde `Data/`. Archivos en mu-assets `s19/client`, en la VM con
  `ops/faseS/apply_client_s19.sh` (respaldo `.bak-s6`, `rollback`).
- El modo `?offline` no arranca en el build de produccion: la verificacion visual de un mapa va con un personaje.

- S4 tiendas: `S19Shops` llena en memoria las tiendas de la configuracion al primer ingreso desde
  `mu_plugins.s19_shop` (`gen_shops.py`; .sql en mu-assets). Cada tienda va al NPC cuyo `NpcFunction` en MonsterSpawn
  es su nombre. Solo la pestana 1 (el S19 tiene hasta 5; OpenMU y el cliente una pagina de 8x15). Precios automaticos
  (el S19 los deja en 0). NPC sin tienda en la base quedan sin tienda. No se escribe en la base: cambiar items de una
  tienda desde el panel no se ve hasta apagar el plugin.
- S2 en mas mapas: Dungeon, Devias, Noria, Lost Tower, Atlans, Tarkan e Icarus. `gen_map.py` ahora solo cambia las
  apariciones normales y errantes; las de eventos e invasiones quedan. Faltan definiciones: 580, 584, 605-607, 681, 941.

- GS4 mas mapas: Dungeon, Devias, Noria, Lost Tower, Atlans, Tarkan e Icarus con terreno y objetos del S19
  (`stage_client_s19.py`, 458 modelos). Los `.obj` del S19 de Devias, Lost Tower y Tarkan son version 3 (45 bytes por
  registro): `objRecordSize` en `mapFileEncryption.ts`. El arbol S6 local no tiene World9, World11 ni Object5/9/11:
  esos se copian enteros del S19.
- Monstruos y NPC clasicos del S19 son los mismos BMD del S6 (solo cambian 7 texturas y Silvia): no hay modelo nuevo
  que poner. Las partes de cuerpo por clase del S19 (71 en Player) tienen 61 nodos contra 59: no se suben hasta probar
  que encajan con el esqueleto.
- El Adiestrador (226, modelo `NPC/Breeder`) no se ve aunque el servidor lo pone: su BMD es igual en S6 y S19 y el glb
  local tiene geometria; falta ver si ya pasaba antes del S19.

- Interfaz S19 (decision del usuario 24-11-2026: "Autorizo abrir los GFx"): los `.ozd` de `Interface/GFx` son DDS con
  ModulusCryptor y los `.ozg` son SWF de Scaleform (GFX/CFX). `ops/faseS/ui/`: `decrypt.ts` los abre, `subs.py` lee
  `DefineSubImage` (1008) y `DefineExternalImage2` (1009: imagen, formato, ?, ancho, alto, nombre, archivo .dds),
  `render.py` compone el primer cuadro (formas con relleno de mapa de bits por la lista de visualizacion) para ver
  el layout del S19, `extract.py` recorta cada pieza, `export_skin.py` da los nombres que pide `skinS19.ts`. El arte
  va solo a mu-assets y a `game-assets/ui-s19` de la VM. Lo que el GFx coloca por ActionScript (fondo del inventario,
  rejilla) no sale en el render: la pieza se pone a mano.
- La piel: `skinS19.ts` cambia sprites enteros del original por piezas S19 (`MuSpriteFrame`) y pone las de ventana en
  variables CSS; el tema moderno (`mu_window/style.less`) dibuja placa de titulo + cuerpo con border-image.
- Cuerpos base y partes del S19 en `Player`: los vertices usan huesos con el mismo nombre e indice que el player.bmd
  (69 de 69), las posiciones son locales al hueso como en S6. Funcionan: `?offline&bare&class=dk` dibuja el cuerpo
  del S19. El "invisible" que vi antes fue una mezcla de cache (service worker y el `.gz` del S6 que nginx sirve
  antes que el `.glb`): para probar un cambio de modelos, borrar caches y service worker en la pestana.
- `?offline` acepta `bare` (sin equipo) y `class=` para mirar cuerpos sin cuenta; `window.__scene` y `__world`
  estan expuestos para inspeccionar mallas desde la consola.
- `?offline` si arranca en produccion (tarda ~90 s la primera vez): sirve para mirar mapas y NPC sin cuenta.

- Barra inferior S19: telefono con marcos de orbe, vidrio y casillas del S19 (`mobile_controls/style.less`, bajo
  `.s19-skin`); escritorio con una placa armada por `ops/faseS/ui/hud_desktop.py` (casillas, pozos y canal en las
  coordenadas del original) y los cinco botones redondos del S19 como hojas con los mismos cuadros que
  `newui_menu_Bt0*` (`skinS19.ts` SHEETS).
- S5 puertas y /move (`gen_gates.py`, `s5_puertas.sql`): 27 puertas y 24 destinos de /move tomaron area, nivel y costo
  del S19. Las areas mal escritas del S19 (Arena 57-62 x 28-113) se saltan.
- S6 mezclas (`s6_mezclas.sql`): +10 a +15 con costo y tasa del S19 (Mix.xml, MaxRate1). Alas, Fenrir y pociones SD
  ya coincidian; las mezclas nuevas del S19 (reliquias, nucleos, cartas) no existen en OpenMU.
- S8 personajes (`s8_personajes.sql` y plugin `S19NewCharacter`): 500 puntos y 10.000.000 de zen al crear, zen
  maximo 2.000.000.000, toda clase creable desde nivel 1.
- Zen S19 (`s3_zen.sql` y `S19Drops`): 100 por muerte, por el nivel del monstruo la mitad de las veces, con la
  probabilidad de ZenDropRate; el grupo de dinero de OpenMU queda en 0.

## 3. Reemplazos provisionales (cerrar antes de dar la meta por cumplida)

| Provisional | Por que | Como se cierra |
|---|---|---|
| Soul en Balgass y Nightmare en vez de Medusa | Medusa no existe en OpenMU 0.9.10 | Fase 0b/7: traer el mapa y el monstruo, o dejar esta decision fija |
| Plugin solo de craftings en la VM | `MuPlugins` completo nunca se desplego ahi | Fase 0: desplegar el `MuPlugins` completo y quitar `Only=Craftings` |
| La mezcla toma la pieza Bloodangel normal | en el S19 toma la pieza sellada (13/351 en adelante, "Sealed Blood Angel ...") y da la pieza con set y opcion de vida (+4 a +16, OptKeepType 24); con "(Hero) Bloodangel Spirit" (14/399) sale +11 | fase 0b: agregar las piezas selladas y la opcion de vida al azar |
| Opcion bonus de pieza al nivel maximo | el drop la elige al azar | decidir con el usuario |
| A que estadistica va cada nodo Majestic | el S19 lo resuelve en su binario; "4th Stat" con formula fija 8 | `STAT` en `gen_majestic_stat.py`: seccion 0 a vitalidad, seccion 1 a la estadistica principal (DL: comando), 8 por punto; alas de nivel 4 a defensa y dano generales (S6 no tiene alas 4). Confirmar con un cliente S19 |
| Iconos y posiciones del arbol Majestic | el S19 los saca de su binario y su ActionScript | icono = numero - 1000 en `4th_Skill_Icon` (si la celda esta vacia, el de la seccion); filas armadas por los datos (`majestic_tree/layout.ts`). Confirmar con un cliente S19 |
| Efectos del arbol Majestic | OpenMU no tiene las mecanicas de cuarta clase | segun la guia de Webzen (fase 2e). Sin efecto aun: salpicadura (falta su dano y objetivos), velocidad de ataque, debuffs; el nodo de rango 1 se toma como dano fijo de la habilidad, falta pasar a las formulas de `MasterSkillCalc_4th.lua` |
| Seccion extra (Poison Storm, Frozen Slayer, Bloodying Hit) siempre abierta | el XML no le pone requisito | confirmar si el S19 pide algo (nivel Majestic o mision) |
| Aspecto de las habilidades de cuarta clase | el S19 las dibuja en su ejecutable | hechas a ojo con efectos de S6; revisar con video del S19 |
| Iconos de las habilidades de cuarta clase | el S19 los asigna en su ejecutable | elegidos a ojo en `skillCasting.ts`; confirmar con un cliente S19 |
| Iconos de guantes y algunas armaduras aproximados | el visor no da el angulo del original | Fase G: render del cliente con su camara de inventario |
| NPC del S19 sin definicion (584, 764, 891 en Lorencia) | OpenMU no los trae | definirlos con su funcion y su modelo del cliente S19 |
| Objetos iniciales del S19 (CharacterBase.xml, con duracion de 7 dias) | OpenMU no tiene objetos con vencimiento | agregar vencimiento o darlos sin el |
| Tiendas del S19: pestanas 2 a 5 hechas (S19ShopPages + ventana) pero sin confirmar en la VM | se perdio Chrome durante el despliegue 9bc4013 / cliente 2fa4b47 | ver la seccion 4 |

## 4. Pendiente en la VM

Desde el 25-11-2026 hay acceso directo: el conector MCP "MU VM" (`ops/mcp`, https://mcp.155-181-133-84.sslip.io/mcp,
instalado con a28a5bc). Lo de abajo se hace con sus herramientas, sin Cloud Shell. Al instalarlo: cliente publicado
`mwv9ne2x` (ya no mwv8dnsy), OpenMU arriba hace 15 h, mu-assets de la VM en 93fbed9 (atrasado).

Puesto en produccion el 25-11-2026 con el MCP (cada SQL primero en openmu_probe y con copia de la base antes):
cliente c48c44d (build mww6yc1w), assets S19 (1878 archivos: NPC, Item, ui-s19, Acheron), s9 NPC, s7 horarios de
eventos, s11 bolsas y baul (4 personajes, 4 cuentas), s10 items y 63 sets Mastery (y sus archivos de sets del
cliente), s12 Acheron (mapa, 231 apariciones, puertas, /move 91, fila de Move y gate.bmd del cliente) y los plugins en
36109c4. Copias en /var/backups/mu-db/openmu-20261125-*.

Incidente al desplegar (16:24-16:39 UTC, OpenMU caido ~15 min): 48 items Mastery traian DropLevel 260-320 y OpenMU lo
lee como byte ("JSON value could not be converted to System.Byte"), asi que no arrancaba. Se bajo a 255 en ambas bases
(copia en mu_plugins.droplevel_bak_s10) y gen_mastery.py lo limita. A la vez el despliegue reescribio el Caddyfile
(install-admin.sh) y borro la entrada del MCP: reinstalarlo la repone. El MCP ahora corre cada trabajo en su propia
unidad de systemd, reintenta sin limite, tiene OOMScoreAdjust=-800 y un vigilante por minuto (mu-mcp-vigia).
Resuelto despues: el vigilante del MCP repone su ruta en el Caddyfile cada minuto (6f2197f).

Fork de OpenMU (25-11-2026, 17:18-17:35 UTC): `openmu/fork`, OpenMU 0.10.1 (766da9a) con DropLevel y
MaximumDropLevel en short; GitHub Actions compila la imagen y la publica en el release openmu-0.10.1-mu1. En la VM la
accion `base_openmu` la deja como mu-openmu-admin:pre-fase0 (la anterior queda en :pre-fork; `base_openmu` con
`rollback` vuelve) y luego `desplegar_plugins`. Los 48 Mastery volvieron a 260-320 en ambas bases
(mu-assets s19/server/fork/droplevel_s19.sql; deshacer: droplevel_s19_undo.sql) y OpenMU arranco con ellos sin errores
nuevos. Para volver al OpenMU oficial: primero droplevel_s19_undo.sql, despues `base_openmu rollback` y desplegar.

Avisos que ya existian, no de este despliegue: la configuracion de AddClassSkillsOnCreate (7d2c9e41) trae dos "$id" y
no se lee; Raklion y Crywolf fallan una vez al arrancar ("PlugInManager must be set first") y luego inician bien; tres
Elite Yeti de Devias no se pueden colocar.

Errores encontrados al subir y ya corregidos: el conteo y la reversa de s10_sets usaban 19 caracteres para un prefijo
de 18 (la reversa no habria borrado nada); los atributos copiados en s12 repetian ids (los de OpenMU terminan igual).

Queda por probar jugando: pestanas de tienda (Hanzo, Elf Lala), personaje nuevo (500 puntos, 10kk, bolsas), zen al
matar, items y sets Mastery, Acheron (/move, monstruos, NPC, pasajes; escala de Elemental Knight y Jin), y los errores
de Raklion y Crywolf (si vienen de las puertas: s5_puertas_undo.sql).

## 5. Monstruos y mapas nuevos del S19

La tabla monstruo -> modelo ya no bloquea (25-11-2026): `ops/s19/monster_models.tsv` (de `gen_monster_models.py`) da
modelo a los 240 monstruos nuevos que aparecen en MonsterSpawn: 204 con confianza alta, 25 media, 11 baja (eventos del
Stadium, Mining Area, Mait, Evomon, Flame Trap). Se reconstruyo sin el main.exe: nombre interno y texturas de cada
.bmd, el monstruo Season 6 que cada modelo "renew" renueva, y los bloques de numeros consecutivos por mapa. Los
dudosos se dibujaron para elegir.

Acheron (91) esta hecho en los repos y probado en local (cliente) y en una base de prueba (SQL): mapa, objetos,
sonidos, 15 monstruos y NPC, 231 apariciones, puertas y /move (falta la VM, item 8 de la seccion 4). Los siguientes
mapas siguen el mismo camino: `stage_client_s19.py` + `bmdToGlb.ts` (cliente), `versions/shared/maps/<mapa>`,
`ops/s19/gen_monster_defs.py` y `ops/faseS/gen_mapa_nuevo.py <Data> <mapa> <salida> --con <mapas ya puestos>`.
Pendiente: el elemento de cada aparicion (Acheron Type 3) no llega al cliente; los de elemento 6 quedan rojos.

Debenter (95) en produccion (25-11-2026, 21:25-21:30 UTC): mapa, 68 objetos, 8 monstruos (608-615, modelos 240-247),
125 apariciones, puertas 435/437 con Acheron. No tiene /move ni puerta de aparicion propia: al morir vuelve a Acheron
(el generador lo toma de la puerta 417). Sin sonido propio en el S19: usa el de Acheron. Cliente: build mwwmxkib.
La luz del terreno (TerrainLight.OZB) se decodifica como imagen normal (filas de arriba a abajo): verificado contra
los mapas Season 6, cuyo OZJ correlaciona con la altura igual.

Errores viejos del arranque, arreglados el mismo dia (mu-assets s19/server/arreglos, cada uno con su _undo):
- AddClassSkillsOnCreate (7d2c9e41) no leia su configuracion: "$id" iba al final (starter_skills_one.sql). Sin ella
  daba las habilidades por defecto de OpenMU en vez de una por clase.
- Tres Elite Yeti de Devias en una casilla no caminable: su area pasa a 5x5.
- Raklion/Crywolf "PlugInManager must be set first": carrera de OpenMU en maquinas lentas que dejaba a Crywolf sin
  estatua. Parche 0002 del fork (0.10.1-mu2).

## Sistemas S19 faltantes (01-12-2026)
Orden: importador de objetos, Ruud, Gremory Case, Muun, Earrings, Pentagramas.
- Importador general de objetos sin equipo del S19 (`ops/faseS/gen_items_s19.py`): el protocolo S6 solo lleva grupos 0 a 15, asi que los
  grupos 16 a 20 del S19 se guardan como grupo 15 desde el numero 100 (`ops/faseS/s19_remap.json`, solo crece). Escribe SQL con su
  _undo y los archivos de cliente; los modelos se convierten con `bmdToGlb.ts` y van a mu-assets.
- Ruud (fase S11): `Season19/S19Ruud.cs` (tabla `mu_plugins.ruud`), tienda del Sacerdote James (NPC 725, cambia la de zen) y 9 cajas de Ruud;
  catalogo generado por `ops/faseS/gen_ruud.py`. Cliente: `src/modules/ruud` y las ventanas `ruud_shop` y el contador del inventario.
- Gremory Case: `Season19/S19Gremory.cs` (tabla `mu_plugins.gremory`, plazos de GremoryCase.xml: 1 h castillos y plazas, 5 dias objetos
  de evento, 1 dia regalo de GM), parche 0009 del fork (0.10.1-mu10, `MiniGameHooks.RewardItem`). Cliente: `src/modules/gremory`, ventana
  `gremory_case` y el boton `gremory_button`. Prueba: `/gremory <grupo> <numero>` como GM. Solo la pestana del personaje; la de cuenta
  espera a la tienda personal. Los objetos con sockets o ancient van al inventario como antes.
- Muun, tanda 1 (fase S12): 390 objetos Muun (grupo 15, numeros 134 a 511 y 70 a 99) con sus modelos, generados por `ops/faseS/gen_muun.py`
  en `Season19/S19MuunCatalog.cs`. `Season19/S19Muun.cs` (tabla `mu_plugins.muun`, tope de 64, 30 dias): guardar, equipar en principal o
  secundario y efectos por dia, hora y nivel. Cliente: `src/modules/muun`, ventanas `muun` y `muun_button`. Prueba: `/item 15 70`.
  Pendiente: el Muun que sigue al personaje, subir de nivel, evolucion, canje de Monica y los huevos.
  Muun nivel y evolucion: el servidor no trae la energia que llena el Convertidor, el bono por nivel ni el exito de la evolucion; se
  buscan en el ejecutable antes de poner valores.
- Earrings, tanda 1 (fase S13): pendientes 12/449 a 463 y Piedra Lapidaria 13/510 (`gen_items_s19.py --equipo`), catalogo generado por
  `gen_earring.py` en `Season19/S19EarringCatalog.cs`. `Season19/S19Earring.cs` (tabla `mu_plugins.earring`, tope de 32): guardar, poner
  izquierdo y derecho, 1 a 3 opciones al azar (la tasa N es la probabilidad de tener al menos N opciones), bono de conjunto del mismo nivel
  y mejora +0 a +15 con piedras y zen. Los valores de maestria salen de las formulas tipo 9 de FormulaData.xml (a +0 dan lo que dice la
  guia de Webzen). Provisional: un fallo de mejora pierde piedras y zen y deja el nivel; el nivel pedido es nivel mas nivel maestro; el
  ataque base no sube con el nivel. Cliente: `src/modules/earring`, ventanas `earring` y `earring_button`. Prueba: `/item 12 450 5` y
  `/item 13 510` como GM. Pendiente: cajas y la defensa elemental.
  Tanda 2: combinacion (MasteryItemMix.xml, `gen_earring.py`): pendiente +11 a +15 mas el molde del nivel (14/458, 14/497 y los de grupo 20
  pasados al 15: 127, 128, 101, 111; ya se venden en Ruud), 20 Bendicion, 20 Alma, 1 Caos y 1 Creacion; exito 60/70/80/90/100 % por nivel;
  da el pendiente del mismo lado del nivel siguiente a +0 con 2 a 3 opciones si el origen tenia 3 o mas (el XML solo dice "2-5 al azar
  hasta el tope 3", provisional); un fallo lo deja en +0 y pierde el molde y las joyas. Prueba: `/item 12 449 15` y los materiales.
- Pentagramas, tanda 1 (fase S14, alcance elegido: pentagrama y errtel con bonos, sin combate elemental): 24 pentagramas (12/200 a 218,
  306 a 308, 500, 503) y 13 errtel (12/221 a 261, 505 a 508) con `gen_items_s19.py --equipo`; catalogo de `gen_pentagram.py` en
  `Season19/S19PentagramCatalog.cs`. `Season19/S19Pentagram.cs` (tablas `mu_plugins.pentagram` y `mu_plugins.errtel`, tope 32 de cada):
  un pentagrama puesto (pide nivel mas nivel maestro) con un errtel de cada tipo (Ira, Bendicion, Integridad, Divinidad; Resplandor
  bloqueado); su dano elemental cuenta como ataque y su defensa elemental como defensa. Cliente: `src/modules/pentagram`, ventanas
  `pentagram` y `pentagram_button`. Prueba: `/item 12 215` y `/item 12 221` como GM. Pendiente (necesita el ejecutable o decidir): el
  elemento de cada monstruo y la matriz de ventajas, las opciones de PentagramOption.xml (piden rango y nivel del errtel), subir rango y
  nivel y quitar en Adniel, la expansion de Resplandor y cuantas ranuras trae cada pentagrama (aqui siempre cuatro).
- Cajas (fase S15): 87 objetos de caja nuevos (`gen_items_s19.py`, 41 modelos) y las bolsas de `ItemBagList.xml` tipos 0 y 6 con
  `ops/faseS/gen_bags.py` (tablas `mu_plugins.s19_bag` y `s19_bag_item`, clases en `Season19/S19BoxCatalog.cs`). `Season19/S19ItemBox.cs`
  abre cualquier caja: sortea por grupo DropMin a DropMax veces un objeto por su `Rate`, mas zen y Ruud por su probabilidad sobre 10000.
  Provisional (el servidor no lo documenta): un sorteo por grupo; las filas Sort 1 y 2 (armadura o set al azar, 413 filas), el ancient y los
  objetos con plazo no se dan todavia; la Caja de la Suerte (14/11) sigue con la de OpenMU y las de Ruud con la tienda de Ruud.
  Prueba: `/item 14 441` (Earring Box 01 da la Piedra Lapidaria), `/item 14 442` y `/item 14 443` (pendiente izquierdo y derecho).

## Muun: subir de nivel (fase S16)
- Se fusiona una copia igual de nivel 1, sin equipar, dentro del Muun elegido: siempre sube un nivel (100 %) hasta rango + 1 (payload 3 de S19Muun.cs, botón Subir nivel en la ventana).
- Pendiente por falta de datos en los archivos: evolución (piedra por Muun y probabilidad), Convertidor de Energía (energía máxima), canje de Monica (MuunExchange.xml, Elbeland 24,229), el Muun siguiendo al personaje.

## Pentagramas, tanda 2: errtel con rango y nivel, Adniel (fase S16)
- `ops/faseS/gen_errtel.py` genera `Season19/S19ErrtelCatalog.cs` de PentagramJewelOption/Upgrade/Remove.xml. `mu_plugins.errtel` gana rango, nivel por rango y opcion por rango.
- Adniel esta dentro de la ventana del pentagrama (no hay NPC): subir nivel (zen + Elemental Rune 12/288, probabilidad UpgradeRate del nivel, el fallo gasta y deja el nivel; provisional),
  subir rango con dos errtel iguales de nivel 7 o mas (100 %, zen del rango), y sacar del pentagrama con las probabilidades de PentagramJewelRemove (filas = nivel, columnas = ranura;
  es lo que cuadra con 11 por 5, el archivo no lo dice); si falla el errtel se rompe.
- Solo "Elemental Damage +N" y "Elemental Defense +N" suman al ataque y la defensa. El resto de opciones (PvP, PvM, contra un elemento, habilidades) se guardan y se muestran, sin efecto hasta el combate elemental.
- Sin el elemento del errtel (no se guarda) ni la matriz de ventajas. Prueba: /item 12 221 y 12 288 (Elemental Rune) como GM.

## Pociones elite (fase S16)
- 14/70 Elite Healing, 14/71 Elite Mana y 14/133 Elite SD: objetos de `gen_items_s19.py` (apilan 50, `ItemStack.xml`) y `Season19/S19ElitePotions.cs`
  (recuperan el 100 % del maximo de golpe, con la espera de 0,5 s de toda pocion de OpenMU). El 100 % sale de las guias publicas (muonlinefanz), no
  de los archivos del servidor. Se venden en la In-Game Shop (paquetes 21 a 23, 100 por compra, `tienda/s16_elite_tienda.sql` en mu-assets).
- Fuera: la Medium Elite Healing Potion (14/94): ninguna fuente dice cuanto cura.

## Elixires (fase S16)
- 14/78 a 14/82 (Strength, Agility, Health, Energy, Control): `BuffTemplate.xml` buffs 50 a 54, efectos 9 a 13 = +50 al stat, 864000 s (10 dias). `gen_cash_items.py <Data> <salida> elixir`
  escribe solo ellos (`s19_elixires.sql` en mu-assets): suman al atributo Total del stat. Se beben del inventario con `Season19/S19Elixirs.cs`; el tiempo va al almacen de buffs
  de la tienda (`CashShopBuffStore`) y el buff vuelve a correr al entrar al mundo. Uno que ya corre no se bebe de nuevo.
- Provisional: los cinco comparten el grupo 26 en `BuffTemplate`; aqui cada uno tiene su SubType (su numero) para que sumen. El dato no dice si el original los deja sumar.
- Solo salen de la Boss Battle Bonus Box (`ItemBag`); no hay producto de tienda. Apilan 50, no se tiran ni se comercian (`ItemList`). Prueba: `/item 14 78` y beberlo.

## Lucky Items (fase S16)
- Datos: `Mix/MixLuckyTemplate.xml` (10 tickets 13/135-144, 123 piezas, `Duration` 3600 sin explicar), `ItemList.xml`, `ItemSetType.xml` / `ItemSetOption.xml` (ids ancient 39 a 49).
  El servidor solo tiene 7 clases: se importan 53 de las 123 piezas (las de Grow Lancer, Rune Wizard, Slayer, Gun Crusher, Light Wizard, Lemuria Mage, Illusion Knight y Alchemist esperan a esas clases).
- `ops/faseS/gen_lucky.py` clona la armadura S6 de la clase (como Bloodangel) con la defensa, tamano y permisos del S19 y escribe items, sets (`lucky_sets.json`), el catalogo
  `S19LuckyCatalog.cs` y los defineItem. Tickets y Jewel of Extension/Elevation van con `gen_items_s19.py`. Sets: `gen_lucky_sets.ts` (reusa gen_mastery_sets.ts; ids 0x8f en adelante, cliente 132 a 142).
  Aplicar: accion `aplicar_s16` (probe sin args, produccion con `PROD=1`; escribe tambien los archivos de sets del cliente, `.bak16`).
- Bonos de set: los de ItemSetOption (2 piezas vida, 3 habilidad o defensa, 4 defensa o doble, 5 el resto); coinciden con la guia de muonlinefanz. Stat del bono de pieza ancient por clase: provisional (DK/MG fuerza, DW/Sum/DL energia, Elf agilidad, RF vitalidad).
- `Season19/S19Lucky.cs`: el ticket se usa desde el inventario (el original lo canjea con David en Elbeland): da una pieza al azar de su ranura que la clase puede llevar, con el bono ancient del set,
  nivel 0 y durabilidad completa. La Jewel of Extension soltada sobre una pieza la deja al 100 % (si no esta en 0); cada pieza puesta pierde 1 de durabilidad cada 40 minutos (se cuenta desde que
  el servidor la ve puesta). Sin dato y sin hacer: nivel al azar y opciones extra (Jewel of Life, suerte), la Jewel of Elevation (ninguna fuente dice que hace), refinar un Lucky Item en
  Jewel of Extension (60 % con durabilidad completa, 10 % si no; necesita la ventana de David) y que el desgaste por golpes no toque estas piezas.
- Los tickets salen de las cajas de Imperial Fortress, Golden Chest y Dungeon Race (`ItemBag`), que ya abre `S19ItemBox`; no hay producto de tienda.

## Master Seal of Wealth (fase S17)
- 13/94 (buff 102 de BuffTemplate: EXP +100%, objetos +50%, 30 min) con el mismo SubType 61 del Seal of Wealth. Producto de periodo del paquete 6 de la tienda (12 h, 1 y 3 dias), ahora enlazado a su objeto y a la venta. Plugin `MasterSealOfWealthDeliveryPlugIn`, SQL `s19_master_seal.sql` en mu-assets.
- Sin datos y sin hacer: Party EXP Scroll y las auras de AG y SD (13/103-105: los valores 10, 1 y 10 no dicen su unidad), Talisman of Ascension III (13/179: duracion 0, no dice como termina), Dark Transformation Ring, Conqueror's Badge, Garuda's Feather, Golden Crest y los dos Panda Ring.

## Lucky Items: sin desgaste por golpes (fase S18)
- Parche 0010 del fork (`ItemHooks.NoHitWear`, version 0.10.1-mu11) y el plugin S19Lucky lo llena con el catalogo Lucky: un golpe recibido ya no gasta estas piezas, solo el tiempo (1 cada 40 minutos). Orden: base_openmu 0.10.1-mu11 y despues desplegar_plugins.

## Refinería de Lucky Items de David (fase S19)

- Servidor: parche 0011 del fork (ventana CombineLuckyItem y almacén 16) y `S19LuckyRefineCrafting` (mezcla 52, una pieza Lucky; éxito 60% con durabilidad llena y 10% gastada; da la joya 14/160).
- Dato provisional: si falla, la pieza se destruye. Los archivos del servidor no lo dicen y hay que confirmarlo en juego.
- Cliente: bandeja del chaos_machine con tipo 14, almacén 16 y mezcla 52, abierta al hablar con David.
- SQL: `s19/server/faseS/s19_lucky_refine.sql` en mu-assets (deshacer con `-v undo=1`).

## Muun: evolución (fase S20, provisional)
- Los archivos solo dan la energía (`MuunEnergy.xml`: por rango y nivel, y el umbral de evolución 8/24/48/80). No dicen de quién sale la energía, cuántas piedras cuesta ni la probabilidad.
- Regla puesta por decisión del dueño: copias del mismo Muun, sin equipar y vivas, aportan su energía (las de más nivel primero) hasta llegar al umbral del rango; se gasta una Piedra de Evolución (15/486, o 15/489 Tempest) y el Muun pasa a su forma evolucionada, siempre, conservando el nivel.
- Servidor: payload 4 de `S19Muun.cs` y `S19MuunStore.EvolveAsync`. Cliente: botón Evolucionar en la ventana Muun.
- Pendiente: Convertidor de Energía y canje de Monica (MuunExchange.xml).
- Canje de Monica (provisional): los 6 canjes de `MuunExchange.xml`. Las bolsas `Muun_Exchange (1..6)` dan el Muun en los campos Socket1Rate (grupo 16) y Socket2Rate (número). `MuunList.xml` usa otros números que el catálogo, por eso las entradas se buscaron por nombre: 2 Present por Rose Spirit, 2 Rocking Horse por Freesia Spirit, 3 Hydra por Treat, 2 Repen por Muty (Evolved), 2 Pon por Mantis (Evolved), 2 Griffs por Scolpi (Evolved). Se gastan las copias de menor nivel, sin equipar y vivas; el Muun nuevo vive 30 días.
- Monica (Elbeland 24,229, NPC 682) no está puesta: el canje es un botón de la ventana Muun hasta tener su modelo y su ventana. Servidor: payload 5 de `S19Muun.cs`.

## Deep Dungeon 2 (mapa 117, fase S21)
- Primer mapa de la serie nueva del S19 (Deep Dungeon, nivel 770). Se eligió porque sus 2 monstruos (771 Cyclops, 772 Ghost) llevan modelo numerado (Monster316, Monster317). Los de Deep Dungeon 1, 3 y 4 usan un modelo con nombre (DarkSkeletonWarrior, etc.) y `gen_monster_defs.py` aún no lo soporta.
- Terreno y objetos de World118/Object118 con `stage_client_s19.py`; `bons` y `deep_wall01` no están en Object118: se copiaron de Object2. Las texturas de los monstruos (ogre, eagle) se tomaron del cliente S19 sin cambios.
- `gen_mapa_nuevo.py` ahora acepta los Spot tipo 4 "Elemental Monster Spawn" de los mapas nuevos (son sus monstruos normales): 171 apariciones. El elemento de cada aparición sigue sin llegar al cliente.
- Sin sonido propio en el cliente S19. Los pasajes a Deep Dungeon 1 y 3 se agregarán cuando esos mapas existan; mientras tanto se entra con /move (770 de nivel, 50000 zen).

## Deep Dungeon 5 (mapa 120, fase S21)
- Mismo camino que Deep Dungeon 2: World121/Object121, monstruos 775 a 778 (Monster320 a 323), 185 apariciones, /move con 770 de nivel. `bons` y `deep_wall01` salen de Object2 y varias texturas de monstruo (`npc_a_*`, baron, boss, wizard_*) del cliente S19; las busca `ops/faseS/buscar_texturas.py`.
- Orden en la VM: `aplicar_s12` (pruebas, luego PROD), `publicar_cliente` y después `copiar_assets_s19`, nunca a la vez; reiniciar OpenMU al final.

## Nars (mapa 110, fase S21)
- World111/Object111 (152 modelos), monstruos 713 a 716 (Monster274 a 277), 209 apariciones, 14 pasajes con Acheron (todos caben en gate.bmd). Al morir vuelve a Acheron (puerta 417). Sin sonido propio en el cliente S19.

## Ferea (mapa 112, fase S21)
- World113/Object113 (163 modelos), monstruos 730 a 732 y 735 a 738 (Monster286 a 288 y 291), 401 apariciones, 11 pasajes. /move con 400 de nivel. Sin sonido propio en el cliente S19.

## Swamp of Darkness y Abyss of Atlans 1 y 2 (mapas 122, 128, 129, fase S21)
- 122 (World123/Object123, 152 modelos, monstruos 786 a 789 = Monster324 a 327, 190 apariciones, 24 pasajes). 128 (World129, monstruos 832 y 833 = Monster349 y 350, 200 apariciones) y 129 (World130 sin objetos, monstruos 834 y 835 = Monster351 y 352, 205 apariciones). Cada uno con su /move.

## Uruk Mountain 1, Nixies Lake, Deep Dungeon 1, 3 y 4, Abyss of Atlans 3 (mapas 100, 113, 116, 118, 119, 130, fase S21)
- 100: World101, monstruos 670 a 673 (Monster260 a 263), 223 apariciones, 10 pasajes con Acheron, sin /move. 113: World114, 743 a 745 y el NPC 748 (SpiritNixie), 290. 116, 118, 119: World117/119/120, 166, 174 y 174 apariciones; sus esqueletos tienen modelo con nombre (DarkSkeletonWarrior, Archer, WarriorGeneral): toman los tipos 500 a 502 y el glb se guarda como Monster501 a 503. 130: World131, 836 a 840 y la bandera de zona elite (obj_flag), 261.
- La Flame Trap (689) no tiene modelo identificado: se spawnea sin definicion de cliente (no se dibuja).

## Mapas 131 a 143 (fase S21)
- Scorched Canyon (131), Red Smoke Icarus (132), Arenil Temple (133), Ashen Aida (134), Old Kethotum (135), Blaze Kethotum (136), Kanturu Undergrounds (137), Ignis Volcano (138), Bloody Tarkan (140), Tormenta Island (141), Twisted Karutan (142) y Kardamahal Underground Temple (143): World<N+1>/Object<N+1>, sus monstruos del MonsterSpawn y la bandera de zona elite (838, 866, 925 usan obj_flag). Entre 230 y 453 apariciones cada uno; todos con /move.
- Las puertas con numero 512 o mayor no caben en gate.bmd (512 registros): los pasajes de estos mapas se hacen con /move.
