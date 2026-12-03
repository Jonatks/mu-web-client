import { defineMonster } from '@/controllers/monsters';

export default defineMonster({
  Numb: 866,
  Name: 'Elite Zone Flag',
  // Season 19 (MonsterList 866): Data/NPC/obj_flag.bmd, ops/s19/monster_models.tsv (medium).
  npcModel: { file: 'obj_flag' },
  maxHealth: 50,
});
