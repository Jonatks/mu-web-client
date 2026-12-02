import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 770,
  Name: 'Deep Dungeon Larva',
  // Season 19 (MonsterList 770): Data/Monster/Monster315.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 314, scale: 1 },
  maxHealth: 195000,
});
