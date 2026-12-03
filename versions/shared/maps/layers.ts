import type { MapLayer } from '@/controllers/maps/layer';
import { lorenciaLayer } from './lorencia';
import { dungeonLayer } from './dungeon';
import { deviasLayer } from './devias';
import { noriaLayer } from './noria';
import { losttowerLayer } from './losttower';
import { stadiumLayer } from './stadium';
import { atlansLayer } from './atlans';
import { tarkanLayer } from './tarkan';
import { devilsquareLayer } from './devilsquare';
import { icarusLayer } from './icarus';
import { bloodcastleLayer } from './bloodcastle';
import { chaoscastleLayer } from './chaoscastle';
import { kalimaLayer } from './kalima';
import { valleyoflorenLayer } from './valleyofloren';
import { landoftrialsLayer } from './landoftrials';
import { aidaLayer } from './aida';
import { crywolfLayer } from './crywolf';
import { kanturu1Layer } from './kanturu1';
import { kanturu2Layer } from './kanturu2';
import { kanturu3Layer } from './kanturu3';
import { gmareaLayer } from './gmarea';
import { balgasbarracksLayer } from './balgasbarracks';
import { balgasrefugeLayer } from './balgasrefuge';
import { cursedtempleLayer } from './cursedtemple';
import { elbelandLayer } from './elbeland';
import { swampLayer } from './swamp';
import { raklionLayer } from './raklion';
import { raklionbossLayer } from './raklionboss';
import { santatownLayer } from './santatown';
import { vulcanusLayer } from './vulcanus';
import { duelarenaLayer } from './duelarena';
import { doppelganger1Layer } from './doppelganger1';
import { doppelganger2Layer } from './doppelganger2';
import { doppelganger3Layer } from './doppelganger3';
import { doppelganger4Layer } from './doppelganger4';
import { empireguardianLayer } from './empireguardian';
import { empireguardian4Layer } from './empireguardian4';
import { loginsceneLayer } from './loginscene';
import { lorenmarketLayer } from './lorenmarket';
import { karutan1Layer } from './karutan1';
import { karutan2Layer } from './karutan2';
import { acheronLayer } from './acheron';
import { debenterLayer } from './debenter';
import { deepDungeon2Layer } from './deepdungeon2';
import { narsLayer } from './nars';
import { deepDungeon5Layer } from './deepdungeon5';
import { kardamahalundergroundtempleLayer } from './kardamahalundergroundtemple';
import { twistedkarutanLayer } from './twistedkarutan';
import { tormentaislandLayer } from './tormentaisland';
import { bloodytarkanLayer } from './bloodytarkan';
import { ignisvolcanoLayer } from './ignisvolcano';
import { kanturuundergroundsLayer } from './kanturuundergrounds';
import { blazekethotumLayer } from './blazekethotum';
import { oldkethotumLayer } from './oldkethotum';
import { ashenaidaLayer } from './ashenaida';
import { areniltempleLayer } from './areniltemple';
import { redsmokeicarusLayer } from './redsmokeicarus';
import { scorchedcanyonLayer } from './scorchedcanyon';
import { abyssofatlans3Layer } from './abyssofatlans3';
import { deepdungeon4Layer } from './deepdungeon4';
import { deepdungeon3Layer } from './deepdungeon3';
import { deepdungeon1Layer } from './deepdungeon1';
import { nixieslakeLayer } from './nixieslake';
import { urukmountain1Layer } from './urukmountain1';
import { abyssofatlans2Layer } from './abyssofatlans2';
import { abyssofatlans1Layer } from './abyssofatlans1';
import { swampofdarknessLayer } from './swampofdarkness';
import { fereaLayer } from './ferea';

/**
 * Every map the client can load. The only place maps are enumerated: no
 * `switch (map)` anywhere else. Order is `ENUM_WORLD` order; nothing here
 * reads another entry, so order carries no meaning beyond listing.
 */
export const MAP_LAYERS: readonly MapLayer[] = [
  lorenciaLayer,
  dungeonLayer,
  deviasLayer,
  noriaLayer,
  losttowerLayer,
  stadiumLayer,
  atlansLayer,
  tarkanLayer,
  devilsquareLayer,
  icarusLayer,
  bloodcastleLayer,
  chaoscastleLayer,
  kalimaLayer,
  valleyoflorenLayer,
  landoftrialsLayer,
  aidaLayer,
  crywolfLayer,
  kanturu1Layer,
  kanturu2Layer,
  kanturu3Layer,
  gmareaLayer,
  balgasbarracksLayer,
  balgasrefugeLayer,
  cursedtempleLayer,
  elbelandLayer,
  swampLayer,
  raklionLayer,
  raklionbossLayer,
  santatownLayer,
  vulcanusLayer,
  duelarenaLayer,
  doppelganger1Layer,
  doppelganger2Layer,
  doppelganger3Layer,
  doppelganger4Layer,
  empireguardianLayer,
  empireguardian4Layer,
  loginsceneLayer,
  lorenmarketLayer,
  karutan1Layer,
  karutan2Layer,
  acheronLayer,
  debenterLayer,
  deepDungeon2Layer,
  narsLayer,
  deepDungeon5Layer,
  fereaLayer,
  swampofdarknessLayer,
  abyssofatlans1Layer,
  abyssofatlans2Layer,
  urukmountain1Layer,
  nixieslakeLayer,
  deepdungeon1Layer,
  deepdungeon3Layer,
  deepdungeon4Layer,
  abyssofatlans3Layer,
  scorchedcanyonLayer,
  redsmokeicarusLayer,
  areniltempleLayer,
  ashenaidaLayer,
  oldkethotumLayer,
  blazekethotumLayer,
  kanturuundergroundsLayer,
  ignisvolcanoLayer,
  bloodytarkanLayer,
  tormentaislandLayer,
  twistedkarutanLayer,
  kardamahalundergroundtempleLayer,
];
