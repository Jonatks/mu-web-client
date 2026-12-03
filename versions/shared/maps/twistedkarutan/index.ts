import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Twisted Karutan (`WD_142TWISTEDKARUTAN`, `World143` / `Object143`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_142TWISTEDKARUTAN];

// The Season 19 spawn gate 699 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 123, y: 120 } as const;

export const twistedkarutanLayer: MapLayer = {
  name: 'twistedkarutan',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
