import { defineWindow } from '@/controllers/interface/windows';
import { PentagramButton } from '.';

export default defineWindow({ id: 'pentagram_button', slot: 'hud', order: 43, component: PentagramButton, module: 'pentagram' });
