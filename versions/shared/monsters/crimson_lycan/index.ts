import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 895,
  Name: 'Crimson Lycan',
  // Season 19 (MonsterList 895): Data/Monster/Monster394.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 393, scale: 1 },
  maxHealth: 4825005,
});
