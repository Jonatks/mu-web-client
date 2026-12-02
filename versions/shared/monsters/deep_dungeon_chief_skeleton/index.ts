import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 769,
  Name: 'Deep Dungeon Chief Skeleton',
  // Season 19 (MonsterList 769): Data/Monster/DarkSkeletonWarriorGeneral.bmd (file Monster503.glb), ops/s19/monster_models.tsv (high).
  model: { type: 502, scale: 1 },
  maxHealth: 801970,
});
