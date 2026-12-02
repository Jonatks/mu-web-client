import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 771,
  Name: 'Deep Dungeon Cyclops',
  // Season 19 (MonsterList 771): Data/Monster/Monster316.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 315, scale: 1 },
  maxHealth: 374945,
});
