import type { InProcessApi } from '../_api/host';
import { Muun } from './state';

/** Wires the Muun state to the server half of the module (`wire.ts`); the button and the window ask for the state. */
export function installNet(api?: InProcessApi): void {
  if (!api) return;
  Muun.send = payload => api.sendPacket(payload);
  api.onPacket(payload => Muun.receive(payload));
}
