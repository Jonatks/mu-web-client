/** Spanish text of the `muun` module. */

import type en from './en';

export default {
  'muun.title': 'Muun',
  'muun.button': 'Muun',
  'muun.main': 'Principal',
  'muun.sub': 'Secundario',
  'muun.inventory': 'Inventario de Muun',
  'muun.carried': 'En tu inventario',
  'muun.empty': 'No tienes ningún Muun.',
  'muun.equipMain': 'Principal',
  'muun.equipSub': 'Secundario',
  'muun.store': 'Guardar',
  'muun.level': 'Nv {level}',
  'muun.over': 'Terminado',
  'muun.stored': 'Muun guardado en el inventario de Muun.',
  'muun.full': 'El inventario de Muun está lleno.',
  'muun.notMuun': 'Ese objeto no es un Muun.',
} satisfies Partial<Record<keyof typeof en, string>>;
