import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Scorched Canyon (`WD_131SCORCHEDCANYON`, `World132` / `Object132`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_131SCORCHEDCANYON];

// The Season 19 spawn gate 620 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 239, y: 14 } as const;

export const scorchedcanyonLayer: MapLayer = {
  name: 'scorchedcanyon',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
