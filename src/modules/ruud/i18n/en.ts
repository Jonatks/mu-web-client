/** English text of the `ruud` module. See src/i18n/readme.md. */

const en = {
  'ruud.title': 'Ruud Shop',
  'ruud.balance': 'Ruud',
  'ruud.buy': 'Buy',
  'ruud.empty': 'Nothing for sale for your class.',
  'ruud.bought': 'Item bought with Ruud.',
  'ruud.notEnough': 'You do not have enough Ruud.',
  'ruud.full': 'Your inventory is full.',
  'ruud.failed': 'This item cannot be bought now.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'src/modules/ruud': typeof en;
  }
}
