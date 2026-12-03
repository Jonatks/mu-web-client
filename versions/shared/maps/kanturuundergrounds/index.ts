import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Kanturu Undergrounds (`WD_137KANTURUUNDERGROUNDS`, `World138` / `Object138`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_137KANTURUUNDERGROUNDS];

// The Season 19 spawn gate 670 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 129, y: 125 } as const;

export const kanturuundergroundsLayer: MapLayer = {
  name: 'kanturuundergrounds',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
