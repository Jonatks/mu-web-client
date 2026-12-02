/** English text of the `muun` module. See src/i18n/readme.md. */

const en = {
  'muun.title': 'Muun',
  'muun.button': 'Muun',
  'muun.main': 'Main',
  'muun.sub': 'Sub',
  'muun.inventory': 'Muun inventory',
  'muun.carried': 'In your inventory',
  'muun.empty': 'You have no Muun.',
  'muun.equipMain': 'Main',
  'muun.equipSub': 'Sub',
  'muun.store': 'Store',
  'muun.level': 'Lv {level}',
  'muun.over': 'Ended',
  'muun.stored': 'Muun stored in the Muun inventory.',
  'muun.full': 'The Muun inventory is full.',
  'muun.merge': 'Level up',
  'muun.merged': 'The Muun gained a level.',
  'muun.maxed': 'That Muun is already at its top level.',
  'muun.mergeRefused': 'It needs another copy of the same Muun, at level 1 and not equipped.',
  'muun.evolve': 'Evolve',
  'muun.evolved': 'The Muun evolved.',
  'muun.noStone': 'You need an Evolution Stone in the inventory.',
  'muun.noEnergy': 'You need more copies of the same Muun, not equipped, to fill its energy.',
  'muun.evolveRefused': 'That Muun cannot evolve.',
  'muun.exchange': 'Exchange',
  'muun.exchangeDo': 'Trade',
  'muun.exchanged': 'Muun exchanged.',
  'muun.exchangeRefused': 'You lack the copies (not equipped, alive) or the Muun inventory is full.',
  'muun.notMuun': 'That item is not a Muun.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'src/modules/muun': typeof en;
  }
}
