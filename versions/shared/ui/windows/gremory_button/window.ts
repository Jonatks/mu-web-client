import { defineWindow } from '@/controllers/interface/windows';
import { GremoryButton } from '.';

export default defineWindow({ id: 'gremory_button', slot: 'hud', order: 40, component: GremoryButton, module: 'gremory' });
