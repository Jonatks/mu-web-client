import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 772,
  Name: 'Deep Dungeon Ghost',
  // Season 19 (MonsterList 772): Data/Monster/Monster317.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 316, scale: 1 },
  maxHealth: 384816,
});
