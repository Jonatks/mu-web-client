import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 840,
  Name: '(Elite) Lizard King of Abyss',
  // Season 19 (MonsterList 840): Data/Monster/Monster354.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 353, scale: 1 },
  maxHealth: 850000,
});
