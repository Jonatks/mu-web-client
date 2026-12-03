import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Bloody Tarkan (`WD_140BLOODYTARKAN`, `World141` / `Object141`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_140BLOODYTARKAN];

// The Season 19 spawn gate 682 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 136, y: 37 } as const;

export const bloodytarkanLayer: MapLayer = {
  name: 'bloodytarkan',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
