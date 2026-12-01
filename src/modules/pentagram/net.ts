import type { InProcessApi } from '../_api/host';
import { Pentagrams } from './state';

/** Wires the pentagram state to the server half of the module (`wire.ts`); the button and the window ask for the state. */
export function installNet(api?: InProcessApi): void {
  if (!api) return;
  Pentagrams.send = payload => api.sendPacket(payload);
  api.onPacket(payload => Pentagrams.receive(payload));
}
