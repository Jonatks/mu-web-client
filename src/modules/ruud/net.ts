import type { InProcessApi } from '../_api/host';
import { MuWindows } from '@/controllers/interface/windowManager';
import { Merchant } from '../npc_shop';
import { Ruud } from './state';

/** Priest James, whose shop the Season 19 sells for Ruud. */
const PRIEST_JAMES = 725;

/** Wires the Ruud state to the server half of the module (`wire.ts`) and Priest James to the Ruud shop window. */
export function installNet(api?: InProcessApi): void {
  if (!api) return;
  Ruud.send = payload => api.sendPacket(payload);
  api.onPacket(payload => Ruud.receive(payload));
  Merchant.shopOverride = npcType => {
    if (npcType !== PRIEST_JAMES) return false;
    MuWindows.setOpen('ruud_shop', true);
    MuWindows.setOpen('inventory', true);
    return true;
  };
}
