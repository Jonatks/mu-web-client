import { defineWindow } from '@/controllers/interface/windows';
import { MuunWindow } from '.';

export default defineWindow({ id: 'muun', slot: 'hud', order: 93, component: MuunWindow, module: 'muun' });
