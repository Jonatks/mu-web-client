import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 778,
  Name: 'Deep Dungeon Gorgon',
  // Season 19 (MonsterList 778): Data/Monster/Monster323.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 322, scale: 1 },
  maxHealth: 1122758,
});
