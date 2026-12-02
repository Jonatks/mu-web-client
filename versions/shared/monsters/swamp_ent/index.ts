import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 786,
  Name: 'Swamp Ent',
  // Season 19 (MonsterList 786): Data/Monster/Monster324.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 323, scale: 1 },
  maxHealth: 1075000,
});
