import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 789,
  Name: 'Mutantile',
  // Season 19 (MonsterList 789): Data/Monster/Monster327.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 326, scale: 1 },
  maxHealth: 1215000,
});
