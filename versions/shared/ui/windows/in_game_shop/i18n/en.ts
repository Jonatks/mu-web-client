/** English text of the `in_game_shop` window. See src/i18n/readme.md. */

const en = {
  'igs.title': 'In-Game Shop',
  'igs.storage': 'Storage',
  'igs.gifts': 'Gifts',
  'igs.item': 'Item',
  'igs.use': 'Use',
  'igs.close': 'Close',
  'igs.buyTitle': 'Buy',
  'igs.buy': 'Buy',
  'igs.cancel': 'Cancel',
  'igs.noOption': 'Not for sale on this server',
  'igs.refused': 'The shop opens only in a safe zone, standing still.',
  'igs.notice.bought': 'Bought: it is in your storage.',
  'igs.notice.used': 'Used: it is in your inventory.',
  'igs.notice.noCoins': 'Not enough coins.',
  'igs.notice.storageFull': 'Your storage is full.',
  'igs.notice.notAvailable': 'This server does not sell it yet.',
  'igs.notice.failed': 'It could not be done.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/in_game_shop': typeof en;
  }
}
