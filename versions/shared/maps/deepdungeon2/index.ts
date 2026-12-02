import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Deep Dungeon 2 (`WD_117DEEPDUNGEON2`, `World118` / `Object118`), a Season 15 map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_117DEEPDUNGEON2];

// The Season 19 gate 546 (`World/GateTemplate.xml`: 131-132, 128-129), where the gate from Deep Dungeon 1 lands.
const SPAWN = { x: 131, y: 128 } as const;

export const deepDungeon2Layer: MapLayer = {
  name: 'deepdungeon2',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: false,
};
