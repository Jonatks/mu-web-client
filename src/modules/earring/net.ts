import type { InProcessApi } from '../_api/host';
import { Earrings } from './state';

/** Wires the earring state to the server half of the module (`wire.ts`); the button and the window ask for the state. */
export function installNet(api?: InProcessApi): void {
  if (!api) return;
  Earrings.send = payload => api.sendPacket(payload);
  api.onPacket(payload => Earrings.receive(payload));
}
