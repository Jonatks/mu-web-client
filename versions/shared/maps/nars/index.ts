import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Nars (`WD_110NARS`, `World111` / `Object111`), a Season 14 map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 * It has no spawn gate of its own (death returns to Acheron).
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_110NARS];

// The Season 19 gate 488 (`World/GateTemplate.xml`: 213-214, 193-196), where the gate from Acheron lands.
const SPAWN = { x: 213, y: 193 } as const;

export const narsLayer: MapLayer = {
  name: 'nars',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
