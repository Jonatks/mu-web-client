import { defineWindow } from '@/controllers/interface/windows';
import { PentagramWindow } from '.';

export default defineWindow({ id: 'pentagram', slot: 'hud', order: 95, component: PentagramWindow, module: 'pentagram' });
