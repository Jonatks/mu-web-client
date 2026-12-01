import type { InProcessApi } from '../_api/host';
import { Gremory } from './state';

/** Wires the Gremory Case state to the server half of the module (`wire.ts`); the button asks for the list. */
export function installNet(api?: InProcessApi): void {
  if (!api) return;
  Gremory.send = payload => api.sendPacket(payload);
  api.onPacket(payload => Gremory.receive(payload));
}
