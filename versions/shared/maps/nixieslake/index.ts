import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Nixies Lake (`WD_113NIXIESLAKE`, `World114` / `Object114`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_113NIXIESLAKE];

// The Season 19 spawn gate 522 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 25, y: 119 } as const;

export const nixieslakeLayer: MapLayer = {
  name: 'nixieslake',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
