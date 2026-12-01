import { defineWindow } from '@/controllers/interface/windows';
import { EarringWindow } from '.';

export default defineWindow({ id: 'earring', slot: 'hud', order: 94, component: EarringWindow, module: 'earring' });
