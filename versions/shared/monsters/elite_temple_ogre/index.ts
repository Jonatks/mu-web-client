import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 870,
  Name: '(Elite) Temple Ogre',
  // Season 19 (MonsterList 870): Data/Monster/Monster373.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 372, scale: 1 },
  maxHealth: 3082700,
});
