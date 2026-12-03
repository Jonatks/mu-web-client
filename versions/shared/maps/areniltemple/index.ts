import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Arenil Temple (`WD_133ARENILTEMPLE`, `World134` / `Object134`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_133ARENILTEMPLE];

// The Season 19 spawn gate 634 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 128, y: 58 } as const;

export const areniltempleLayer: MapLayer = {
  name: 'areniltemple',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
