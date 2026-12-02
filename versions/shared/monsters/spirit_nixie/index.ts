import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 748,
  Name: 'Spirit Nixie',
  // Season 19 (MonsterList 748): Data/NPC/SpiritNixie.bmd, ops/s19/monster_models.tsv (high).
  npcModel: { file: 'SpiritNixie' },
  maxHealth: 10,
});
