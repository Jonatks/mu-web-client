import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 926,
  Name: 'Bloody Mutant',
  // Season 19 (MonsterList 926): Data/Monster/Monster425.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 424, scale: 1 },
  maxHealth: 6598996,
});
