import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Deep Dungeon 1 (`WD_116DEEPDUNGEON1`, `World117` / `Object117`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_116DEEPDUNGEON1];

// The Season 19 spawn gate 561 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 120, y: 126 } as const;

export const deepdungeon1Layer: MapLayer = {
  name: 'deepdungeon1',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
