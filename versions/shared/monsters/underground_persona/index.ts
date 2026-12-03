import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 905,
  Name: 'Underground Persona',
  // Season 19 (MonsterList 905): Data/Monster/Monster404.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 403, scale: 1 },
  maxHealth: 3951000,
});
