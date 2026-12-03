import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 847,
  Name: 'Scorched Wizard',
  // Season 19 (MonsterList 847): Data/Monster/Monster357.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 356, scale: 1 },
  maxHealth: 2248000,
});
