import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 731,
  Name: 'Ferea Archer',
  // Season 19 (MonsterList 731): Data/Monster/Monster287.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 286, scale: 1 },
  maxHealth: 98000,
});
