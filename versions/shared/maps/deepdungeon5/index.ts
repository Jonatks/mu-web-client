import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Deep Dungeon 5 (`WD_120DEEPDUNGEON5`, `World121` / `Object121`), a Season 15 map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_120DEEPDUNGEON5];

// The Season 19 spawn gate 565 (`World/GateTemplate.xml`).
const SPAWN = { x: 126, y: 119 } as const;

export const deepDungeon5Layer: MapLayer = {
  name: 'deepdungeon5',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: false,
};
