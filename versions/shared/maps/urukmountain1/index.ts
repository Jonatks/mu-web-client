import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Uruk Mountain 1 (`WD_100URUKMOUNTAIN1`, `World101` / `Object101`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_100URUKMOUNTAIN1];

// The Season 19 spawn gate 451 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 24, y: 86 } as const;

export const urukmountain1Layer: MapLayer = {
  name: 'urukmountain1',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
