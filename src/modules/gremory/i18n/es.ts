/** Spanish text of the `gremory` module. */

import type en from './en';

export default {
  'gremory.title': 'Gremory Case',
  'gremory.button': 'Gremory Case',
  'gremory.empty': 'No tienes nada pendiente.',
  'gremory.claim': 'Reclamar',
  'gremory.claimed': 'Objeto movido a tu inventario.',
  'gremory.full': 'Tu inventario no tiene lugar para él.',
  'gremory.gone': 'Esta recompensa ya no está.',
  'gremory.left': 'Quedan {time}',
  'gremory.source.chaosCastle': 'Chaos Castle',
  'gremory.source.bloodCastle': 'Blood Castle',
  'gremory.source.illusionTemple': 'Illusion Temple',
  'gremory.source.doppelganger': 'Doppelganger',
  'gremory.source.devilSquare': 'Devil Square',
  'gremory.source.imperialGuardian': 'Imperial Guardian',
  'gremory.source.event': 'Evento',
  'gremory.source.gift': 'Regalo de GM',
} satisfies Partial<Record<keyof typeof en, string>>;
