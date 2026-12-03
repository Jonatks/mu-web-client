import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 944,
  Name: 'Storm Fiend',
  // Season 19 (MonsterList 944): Data/Monster/Monster434.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 433, scale: 1 },
  maxHealth: 7120000,
});
