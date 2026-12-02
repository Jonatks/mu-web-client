import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 767,
  Name: 'Deep Dungeon Skeleton Warrior',
  // Season 19 (MonsterList 767): Data/Monster/DarkSkeletonWarrior.bmd (file Monster501.glb), ops/s19/monster_models.tsv (high).
  model: { type: 500, scale: 1 },
  maxHealth: 200000,
});
