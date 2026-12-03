import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 943,
  Name: 'Storm Reaper',
  // Season 19 (MonsterList 943): Data/Monster/Monster433.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 432, scale: 1 },
  maxHealth: 7087500,
});
