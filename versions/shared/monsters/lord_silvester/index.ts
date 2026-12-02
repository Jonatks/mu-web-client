import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 673,
  Name: 'Lord Silvester',
  // Season 19 (MonsterList 673): Data/Monster/Monster263.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 262, scale: 1 },
  maxHealth: 8000000,
});
