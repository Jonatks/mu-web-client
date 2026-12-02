import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Deep Dungeon 4 (`WD_119DEEPDUNGEON4`, `World120` / `Object120`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_119DEEPDUNGEON4];

// The Season 19 spawn gate 564 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 125, y: 119 } as const;

export const deepdungeon4Layer: MapLayer = {
  name: 'deepdungeon4',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
