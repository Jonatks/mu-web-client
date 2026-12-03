import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Kardamahal UnderGround Temple (`WD_143KARDAMAHALUNDERGROUNDTEMPLE`, `World144` / `Object144`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_143KARDAMAHALUNDERGROUNDTEMPLE];

// The Season 19 spawn gate 704 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 123, y: 20 } as const;

export const kardamahalundergroundtempleLayer: MapLayer = {
  name: 'kardamahalundergroundtemple',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
