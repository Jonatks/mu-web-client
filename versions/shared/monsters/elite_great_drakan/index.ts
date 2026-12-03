import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 864,
  Name: '(Elite) Great Drakan',
  // Season 19 (MonsterList 864): Data/Monster/Monster370.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 369, scale: 1 },
  maxHealth: 2722700,
});
