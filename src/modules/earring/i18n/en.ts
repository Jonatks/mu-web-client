/** English text of the `earring` module. See src/i18n/readme.md. */

const en = {
  'earring.title': 'Earrings',
  'earring.button': 'Earrings',
  'earring.left': 'Left',
  'earring.right': 'Right',
  'earring.box': 'Earring box',
  'earring.carried': 'In your inventory',
  'earring.empty': 'You have no earrings.',
  'earring.wear': 'Wear',
  'earring.store': 'Store',
  'earring.raise': 'Raise',
  'earring.level': '+{level}',
  'earring.stones': 'Lapidary Stones: {n}',
  'earring.cost': 'Needs {n} stones and {zen} zen ({rate}%)',
  'earring.set': 'Set bonus',
  'earring.stored': 'Earring stored in the earring box.',
  'earring.full': 'The earring box is full.',
  'earring.notEarring': 'That item is not an earring.',
  'earring.tooLow': 'Your level is too low for that earring.',
  'earring.wrongSide': 'That earring does not go on that side.',
  'earring.raised': 'The earring is now +{level}.',
  'earring.failed': 'The raise failed. The stones and the zen are lost.',
  'earring.noStones': 'You need more Lapidary Stones.',
  'earring.noZen': 'You need more zen.',
  'earring.top': 'The earring is already at +15.',
  'earring.combine': 'Combine',
  'earring.combined': 'The earring became one of the next tier, at +0.',
  'earring.combineFailed': 'The combination failed. The earring is back to +0 and the mold and jewels are lost.',
  'earring.combineLow': 'Only an earring of +11 or more can be combined.',
  'earring.combineMissing': 'You need the casting mold, 20 Jewels of Bless, 20 Jewels of Soul, 1 Jewel of Chaos and 1 Jewel of Creation.',
  'earring.combineLast': 'That earring is of the last tier.',
  'earring.notYours': 'That earring is not yours.',
  'earring.opt.0': 'Strength +{v}',
  'earring.opt.1': 'Agility +{v}',
  'earring.opt.2': 'Energy +{v}',
  'earring.opt.3': 'Vitality +{v}',
  'earring.opt.4': 'Command +{v}',
  'earring.opt.9': 'Attack speed +{v}',
  'earring.opt.11': 'Maximum HP +{v}',
  'earring.opt.12': 'Maximum mana +{v}',
  'earring.opt.14': 'AG recovery +{v}',
  'earring.opt.15': 'Critical damage rate +{v}%',
  'earring.opt.16': 'Critical damage +{v}',
  'earring.opt.17': 'Excellent damage rate +{v}%',
  'earring.opt.18': 'Excellent damage +{v}',
  'earring.opt.19': 'Skill damage +{v}',
  'earring.opt.21': 'Ignore enemy defense +{v}%',
  'earring.opt.23': 'Attack and wizardry +{v}',
  'earring.opt.24': 'All stats +{v}',
  'earring.opt.28': 'Mastery attack and wizardry +{v}',
  'earring.opt.29': 'Mastery excellent damage +{v}',
  'earring.opt.30': 'Mastery critical damage +{v}',
  'earring.opt.31': 'Mastery damage +{v}',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'src/modules/earring': typeof en;
  }
}
