import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Ashen Aida (`WD_134ASHENAIDA`, `World135` / `Object135`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_134ASHENAIDA];

// The Season 19 spawn gate 643 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 125, y: 30 } as const;

export const ashenaidaLayer: MapLayer = {
  name: 'ashenaida',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
