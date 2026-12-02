import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 773,
  Name: 'Deep Dungeon Hellhound',
  // Season 19 (MonsterList 773): Data/Monster/Monster318.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 317, scale: 1 },
  maxHealth: 610731,
});
