import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Blaze Kethotum (`WD_136BLAZEKETHOTUM`, `World137` / `Object137`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_136BLAZEKETHOTUM];

// The Season 19 spawn gate 659 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 126, y: 18 } as const;

export const blazekethotumLayer: MapLayer = {
  name: 'blazekethotum',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
