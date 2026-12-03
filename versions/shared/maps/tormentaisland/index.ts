import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Tormenta Island (`WD_141TORMENTAISLAND`, `World142` / `Object142`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_141TORMENTAISLAND];

// The Season 19 spawn gate 694 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 129, y: 121 } as const;

export const tormentaislandLayer: MapLayer = {
  name: 'tormentaisland',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
