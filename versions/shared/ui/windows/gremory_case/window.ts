import { defineWindow } from '@/controllers/interface/windows';
import { GremoryCaseWindow } from '.';

export default defineWindow({ id: 'gremory_case', slot: 'hud', order: 92, component: GremoryCaseWindow, module: 'gremory' });
