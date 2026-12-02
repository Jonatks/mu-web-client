import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Abyss of Atlans 3 (`WD_130ABYSSOFATLANS3`, `World131` / `Object131`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_130ABYSSOFATLANS3];

// The Season 19 spawn gate 619 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 129, y: 124 } as const;

export const abyssofatlans3Layer: MapLayer = {
  name: 'abyssofatlans3',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
