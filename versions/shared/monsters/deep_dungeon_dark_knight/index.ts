import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 777,
  Name: 'Deep Dungeon Dark Knight',
  // Season 19 (MonsterList 777): Data/Monster/Monster322.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 321, scale: 1 },
  maxHealth: 1011716,
});
