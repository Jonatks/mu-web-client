import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 835,
  Name: 'Silver Valkyrie of Abyss',
  // Season 19 (MonsterList 835): Data/Monster/Monster352.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 351, scale: 1 },
  maxHealth: 1675000,
});
