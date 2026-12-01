/** Spanish text of the `ruud` module. */

import type en from './en';

export default {
  'ruud.title': 'Tienda de Ruud',
  'ruud.balance': 'Ruud',
  'ruud.buy': 'Comprar',
  'ruud.empty': 'No hay nada a la venta para tu clase.',
  'ruud.bought': 'Objeto comprado con Ruud.',
  'ruud.notEnough': 'No tienes suficiente Ruud.',
  'ruud.full': 'Tu inventario está lleno.',
  'ruud.failed': 'Este objeto no se puede comprar ahora.',
} satisfies Partial<Record<keyof typeof en, string>>;
