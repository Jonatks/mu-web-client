/** English text of the `majestic_tree` window. See src/i18n/readme.md. */

const en = {
  'majesticTree.title': 'Majestic skill tree',
  'majesticTree.level': 'Majestic level {level}',
  'majesticTree.points': 'Points {points}',
  'majesticTree.spent': 'Spent {points}',
  'majesticTree.pick': 'Pick a skill to see it and raise it.',
  'majesticTree.levelOf': 'Level {points} / {max}',
  'majesticTree.value': 'Value {now}',
  'majesticTree.valueNext': 'Value {now} -> {next}',
  'majesticTree.cost': 'Next level costs {cost} points',
  'majesticTree.full': 'At its top',
  'majesticTree.closed': 'Locked: raise the skill before it first',
  'majesticTree.open': 'Majestic tree',
  'majesticTree.noEffect': 'No effect in combat yet on this server',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/majestic_tree': typeof en;
  }
}
