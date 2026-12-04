# fork

Nuestros cambios al propio OpenMU, para lo que un plugin no alcanza. El resto de `openmu/` sigue siendo plugins sobre la
imagen oficial; aqui solo hay parches chicos sobre la version exacta que corre la VM.

```
BASE                    commit de MUnique/OpenMU de la imagen de la VM (0.10.1, 766da9a, publicada el 01-11-2026)
VERSION                 nombre de nuestra version (0.10.1-mu10); subirlo al cambiar un parche
0001-droplevel-short.patch   ItemDefinition.DropLevel y MaximumDropLevel de byte a short
0002-mapinitializer-antes-de-tareas.patch   GameContext da PlugInManager al MapInitializer antes de sus tareas
0003-login-nuevo-cierra-el-anterior.patch   un login nuevo de la misma cuenta desconecta la sesion vieja
0004-ganchos-de-habilidad.patch   SkillHooks: dano y golpes extra por personaje que llena un plugin
0005-alcance-objetivos-salpicadura.patch   SkillHooks: objetivos extra, radio del area y salpicadura
0006-factor-de-caida.patch   DropHooks: factor de caida de objetos por jugador
0007-objetos-de-periodo.patch   ItemHooks: objetos que vencen (sin comercio, venta ni desgaste de mascota)
0008-bit-de-periodo.patch   el objeto serializado lleva el bit de periodo (byte 5, 0x02) para el cliente
0009-recompensas-de-minijuegos.patch   MiniGameHooks: un plugin recibe los objetos de recompensa de los eventos
0010-sin-desgaste-por-golpe.patch   ItemHooks.NoHitWear: objetos de defensa que no se gastan cuando golpean al personaje
0011-ventana-lucky-item.patch   los almacenes del dialogo Lucky Item de David (15 canje, 16 refinado) y su resultado con el objeto
0012-limite-pool-conexiones.patch   cada rol limita su pool de Npgsql (Maximum Pool Size, DB_MAX_POOL, 6 por defecto)
apply-vm.sh             en la VM: baja el release, lo pone como base (mu-openmu-admin:pre-fase0) y guarda la anterior
                        como :pre-fork; `rollback` vuelve a ella
```

`.github/workflows/openmu-fork.yml` compila la imagen en GitHub Actions (la VM de 1 GB no puede) y la publica como
archivo del release `openmu-<VERSION>`. En la VM: `apply-vm.sh <VERSION>` y despues `deploy.sh <sha>` (los plugins se
compilan sobre la nueva base). Con el MCP: accion `base_openmu` y luego `desplegar_plugins`.

## 0001: DropLevel de byte a short
El S19 tiene items con nivel de aparicion de hasta 1500 (178 pasan de 255; los Mastery van de 260 a 320). OpenMU lo
guardaba como byte: con mas de 255 no arranca, y con el valor recortado cambian el precio de venta y reparacion y los
bonos excelentes y ancient (`ItemPowerUpFactory` divide por ese nivel). La columna ya es `smallint` en la base, asi que no
hay migracion: cambian el modelo, su modelo compilado de EF y la instantanea. OpenMU ignora `PendingModelChangesWarning`.

## 0012: limite del pool de conexiones
Cada rol (postgres, config, account, friend, guild) tiene su propio pool de Npgsql y su maximo por defecto es 100, mas que las
conexiones que admite Postgres. Con un jugador conectado la base se llenaba y el login fallaba (53300). Ahora
`DatabaseConnectionStringHelper` agrega `Maximum Pool Size=6` si la cadena no lo trae; `DB_MAX_POOL` lo cambia.

## 0002: el MapInitializer listo antes de las tareas periodicas
GameContext arranca su temporizador de tareas (Crywolf, Raklion) a 1 s, pero GameServer le pasa el PlugInManager al
MapInitializer recien al terminar su constructor. En la VM lenta la primera tarea llega antes: "PlugInManager must be
set first", y Crywolf deja el mapa 34 sin estatua ni altares, asi que el evento no corre nunca. Ahora GameContext los
asigna en su constructor, antes del temporizador.

## 0003: un login nuevo cierra la sesion vieja
OpenMU solo avisaba a la sesion abierta ("alguien intento entrar con tu cuenta"). En el celular, al minimizar Chrome la
pagina se congela y el servidor tarda unos 2 minutos en soltar la sesion; el cliente reintenta el login y recibia
"AccountAlreadyConnected". Ahora el aviso va seguido de la desconexion (que guarda el personaje) y el reintento entra.

## 0004: ganchos de habilidad por personaje
El arbol Majestic del S19 sube una habilidad para un personaje (dano, golpes por objetivo). OpenMU calcula el dano de la
habilidad (`GetDamage`) y los golpes (`NumberOfHitsPerAttack`) solo con la definicion compartida, sin punto de plugin.
`SkillHooks` agrega dos delegados que el plugin Majestic llena (`MajesticEffects`): dano extra sobre el de la habilidad
y golpes extra en los ataques de area y dirigidos. Vacios, OpenMU queda igual.

## 0005: objetivos, radio y salpicadura por personaje
Tres ganchos mas en `SkillHooks` para el arbol Majestic: objetivos extra en las habilidades de area con tope de golpes
(`MaximumNumberOfHitsPerAttack`), radio extra donde el area busca objetivos (`GetTargetsInRange`) y una salpicadura
alrededor del objetivo de un golpe directo (a 1 casilla, "1 Tile" segun la guia de Webzen; el plugin no la usa hasta saber su dano).

## 0006: factor de caida de objetos por jugador
Los sellos del S19 (Seal of Wealth, Seal of Divinity) suben la caida de objetos ("Increases Item Drop Rate to 150%",
efecto 7 de BuffTemplate). OpenMU no tiene ese atributo ni un punto de plugin en `DefaultDropGenerator`. `DropHooks`
agrega un factor por jugador que multiplica la probabilidad de los grupos de objetos (no la del dinero); el plugin
CashShopBuffs lo llena con el atributo "Item Drop Rate". Vacio, OpenMU queda igual.

## 0007: objetos de periodo
Las mascotas de la tienda S19 se venden por 12 horas a 30 dias. OpenMU no tiene objetos que vencen. `ItemHooks.IsPeriodItem`
marca uno: no se puede comerciar, vender a un NPC ni poner en tienda personal (decision del usuario) y como mascota no
pierde durabilidad ("Pets purchased from the Cash Item Shop do not lose HP but rather have an expiration time and date",
muonlinefanz). El plugin CashShopPeriodItems lo llena y quita el objeto al vencer. Vacio, OpenMU queda igual.

## 0008: bit de periodo en el objeto
El cliente original marca un objeto que vence con el bit 0x02 del byte 5 del objeto (`byOption380 & 0x02`, ItemMng.cpp) y con
el solo oculta la durabilidad y muestra el fin. `ItemSerializer` lo pone cuando `ItemHooks.IsPeriodItem` dice que vence. La fecha
llega aparte, en D2 12 (plugin CashShopPeriodItems). Vacio el gancho, el byte queda igual.

## 0009: recompensas de minijuegos
En el S19 los premios de Blood Castle, Chaos Castle, Devil Square y los demas eventos van al Gremory Case y no al inventario ni
al suelo. `MiniGameRewardService.GiveItemRewardAsync` los daba directo. `MiniGameHooks.RewardItem` recibe el jugador, el objeto
generado y el minijuego, y devuelve true cuando se lo quedo (el plugin S19Gremory). Vacio, OpenMU queda igual.

## 0010: objetos que no se gastan con los golpes
Los Lucky Items del S19 solo pierden durabilidad con el tiempo (1 cada 40 minutos puestos, plugin S19Lucky). OpenMU gasta una
armadura puesta al azar en cada golpe recibido (`DecreaseDefenseItemDurabilityAsync`). `ItemHooks.NoHitWear` marca los que no
se gastan; el plugin S19Lucky lo llena con el catalogo Lucky. Vacio, OpenMU queda igual.

## 0011: la ventana Lucky Item de David
El dialogo Lucky Item (NpcWindow `CombineLuckyItem`, 0x26 en el cliente) mueve sus objetos con dos almacenes propios, 15 (canje) y 16
(refinado, `STORAGE_TYPE::LUCKYITEM_TRADE` / `LUCKYITEM_REFINERY`). La base no los tenia: `ItemStorageKind` y `Storages` los agregan, `MoveItemAction`
los manda al almacen temporal mientras David esta abierto y `ItemCraftAction` no manda la lista de objetos al dialogo del Caos (el cliente recibe
el objeto con el resultado). Es lo mismo que agrego despues OpenMU; cuando la base lo traiga, el parche se quita.
