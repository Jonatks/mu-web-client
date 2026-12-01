import { defineWindow } from '@/controllers/interface/windows';
import { MuunButton } from '.';

export default defineWindow({ id: 'muun_button', slot: 'hud', order: 41, component: MuunButton, module: 'muun' });
