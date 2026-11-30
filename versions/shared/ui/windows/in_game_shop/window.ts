import { defineWindow } from '@/controllers/interface/windows';
import { InGameShopWindow } from '.';

export default defineWindow({ id: 'in_game_shop', slot: 'hud', order: 297, component: InGameShopWindow, module: 'cash_shop' });
