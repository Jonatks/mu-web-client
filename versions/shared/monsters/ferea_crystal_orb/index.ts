import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 735,
  Name: 'Ferea Crystal Orb',
  // Season 19 (MonsterList 735): Data/Monster/Monster291.bmd, ops/s19/monster_models.tsv (medium).
  model: { type: 290, scale: 1 },
  maxHealth: 5000000,
});
