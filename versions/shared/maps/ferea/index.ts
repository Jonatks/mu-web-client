import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Ferea (`WD_112FEREA`, `World113` / `Object113`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_112FEREA];

// The Season 19 spawn gate 509 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 236, y: 152 } as const;

export const fereaLayer: MapLayer = {
  name: 'ferea',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
