import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Deep Dungeon 3 (`WD_118DEEPDUNGEON3`, `World119` / `Object119`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_118DEEPDUNGEON3];

// The Season 19 spawn gate 563 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 123, y: 123 } as const;

export const deepdungeon3Layer: MapLayer = {
  name: 'deepdungeon3',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
