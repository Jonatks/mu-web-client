import { defineWindow } from '@/controllers/interface/windows';
import { HelpWindow } from '.';

export default defineWindow({ id: 'help', slot: 'hud', order: 363, component: HelpWindow });
