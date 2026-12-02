import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 833,
  Name: 'Vepar of Abyss',
  // Season 19 (MonsterList 833): Data/Monster/Monster350.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 349, scale: 1 },
  maxHealth: 1520000,
});
