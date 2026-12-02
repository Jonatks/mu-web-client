import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 775,
  Name: 'Deep Dungeon Thunder Lich',
  // Season 19 (MonsterList 775): Data/Monster/Monster320.bmd, ops/s19/monster_models.tsv (high).
  model: { type: 319, scale: 1 },
  maxHealth: 999378,
});
