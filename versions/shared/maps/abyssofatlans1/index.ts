import { ENUM_WORLD } from '@/core/types';
import type { MapLayer } from '@/controllers/maps/layer';
import { FULL_TILES } from '../recipes';

/**
 * Abyss of Atlans 1 (`WD_128ABYSSOFATLANS1`, `World129` / `Object129`), a map drawn from the Season 19 client's files.
 * Data only, like Acheron: no original source to port, and no sound or music of its own in that client.
 */

const WORLDS: readonly ENUM_WORLD[] = [ENUM_WORLD.WD_128ABYSSOFATLANS1];

// The Season 19 spawn gate 617 (`World/GateTemplate.xml`), where a character that dies comes back.
const SPAWN = { x: 130, y: 127 } as const;

export const abyssofatlans1Layer: MapLayer = {
  name: 'abyssofatlans1',
  worlds: WORLDS,
  tiles: FULL_TILES,
  spawn: SPAWN,
  outdoor: true,
};
