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
  'muun.notMuun': 'That item is not a Muun.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'src/modules/muun': typeof en;
  }
}
