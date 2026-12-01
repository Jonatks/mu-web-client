import { defineWindow } from '@/controllers/interface/windows';
import { EarringButton } from '.';

export default defineWindow({ id: 'earring_button', slot: 'hud', order: 42, component: EarringButton, module: 'earring' });
