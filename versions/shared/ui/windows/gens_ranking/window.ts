import { defineWindow } from '@/controllers/interface/windows';
import { GensRankingWindow } from '.';

export default defineWindow({ id: 'gens_ranking', slot: 'hud', order: 296, component: GensRankingWindow });
