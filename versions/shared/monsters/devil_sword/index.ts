import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 963,
  Name: 'Devil Sword',
  // Season 19 (MonsterList 963): Data/Monster/Monster306.bmd, ops/s19/monster_models.tsv (medium).
  model: { type: 305, scale: 1 },
  maxHealth: 8102560,
});
