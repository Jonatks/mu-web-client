import { defineWindow } from '@/controllers/interface/windows';
import { RuudShopWindow } from '.';

export default defineWindow({ id: 'ruud_shop', slot: 'hud', order: 91, component: RuudShopWindow, module: 'ruud' });
