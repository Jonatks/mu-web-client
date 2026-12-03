import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Old Kethotum (`WD_135OLDKETHOTUM`, `World136` / `Object136`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_135OLDKETHOTUM];

// The Season 19 spawn gate 648 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 126, y: 17 } as const;

export const oldkethotumLayer: MapLayer = {
  name: 'oldkethotum',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
