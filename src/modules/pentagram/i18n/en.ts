/** English text of the `pentagram` module. See src/i18n/readme.md. */

const en = {
  'pentagram.title': 'Pentagram',
  'pentagram.button': 'Pentagram',
  'pentagram.slot': 'Pentagram',
  'pentagram.kind0': 'Anger',
  'pentagram.kind1': 'Blessing',
  'pentagram.kind2': 'Integrity',
  'pentagram.kind3': 'Divinity',
  'pentagram.kept': 'Pentagrams and errtels',
  'pentagram.carried': 'In your inventory',
  'pentagram.empty': 'You have nothing stored.',
  'pentagram.wear': 'Wear',
  'pentagram.takeOff': 'Take off',
  'pentagram.insert': 'Insert',
  'pentagram.takeOut': 'Take out',
  'pentagram.store': 'Store',
  'pentagram.totals': 'Elemental damage {damage} - defense {defense}',
  'pentagram.worn': 'Worn',
  'pentagram.stored': 'Stored in the pentagram box.',
  'pentagram.full': 'The pentagram box is full.',
  'pentagram.notPentagram': 'That item is not a pentagram or an errtel.',
  'pentagram.tooLow': 'Your level is too low for that pentagram.',
  'pentagram.notYours': 'That item is not yours.',
  'pentagram.kindTaken': 'The pentagram already has an errtel of that kind.',
  'pentagram.locked': 'The Radiance slot is locked.',
  'pentagram.broke': 'The errtel broke when you took it out.',
  'pentagram.rankLevel': 'Rank {rank} Lv {level}',
  'pentagram.chance': '{percent}% to level up',
  'pentagram.levelCost': 'Level up: {zen} zen, {runes} Elemental Rune (you have {have})',
  'pentagram.rankCost': 'Rank up: {zen} zen and a copy at Lv 7 or more',
  'pentagram.levelUp': 'Level up',
  'pentagram.rankUp': 'Rank up',
  'pentagram.leveled': 'The errtel reached level {level}.',
  'pentagram.levelFailed': 'The level up failed.',
  'pentagram.noZen': 'You do not have enough zen.',
  'pentagram.noRunes': 'You do not have enough Elemental Runes.',
  'pentagram.ranked': 'The errtel gained a rank.',
  'pentagram.topRank': 'That errtel is at its top rank.',
  'pentagram.noPentagram': 'Wear a pentagram first.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'src/modules/pentagram': typeof en;
  }
}
