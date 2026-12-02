import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Swamp of Darkness (`WD_122SWAMPOFDARKNESS`, `World123` / `Object123`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_122SWAMPOFDARKNESS];

// The Season 19 spawn gate 567 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 134, y: 117 } as const;

export const swampofdarknessLayer: MapLayer = {
  name: 'swampofdarkness',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
