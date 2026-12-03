import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Ignis Volcano (`WD_138IGNISVOLCANO`, `World139` / `Object139`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_138IGNISVOLCANO];

// The Season 19 spawn gate 675 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 125, y: 123 } as const;

export const ignisvolcanoLayer: MapLayer = {
  name: 'ignisvolcano',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
