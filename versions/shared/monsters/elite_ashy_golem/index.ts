import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 879,
  Name: '(Elite) Ashy Golem',
  // Season 19 (MonsterList 879): Data/Monster/Monster389.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 388, scale: 1 },
  maxHealth: 3477000,
});
