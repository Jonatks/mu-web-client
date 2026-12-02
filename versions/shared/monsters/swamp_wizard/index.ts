import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 788,
  Name: 'Swamp Wizard',
  // Season 19 (MonsterList 788): Data/Monster/Monster326.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 325, scale: 1 },
  maxHealth: 1205000,
});
