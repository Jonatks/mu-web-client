import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 768,
  Name: 'Deep Dungeon Chief Skeleton Archer',
  // Season 19 (MonsterList 768): Data/Monster/DarkSkeletonArcher.bmd (file Monster502.glb), ops/s19/monster_models.tsv (high).
  model: { type: 501, scale: 1 },
  maxHealth: 616900,
});
