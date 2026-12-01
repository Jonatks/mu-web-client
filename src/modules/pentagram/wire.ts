/**
 * The Season 19 pentagram, on module id `pentagram`: the server half is `S19Pentagram.cs` (openmu/plugins). Out: `0` asks for the state,
 * `1, id (4, little endian)` wears a pentagram (id 0 takes it off), `2, inventory slot` stores the pentagram or errtel of the inventory,
 * `3, errtel (4), pentagram (4)` puts an errtel into a pentagram, `4, errtel (4)` takes it out. In: `0, count (2)` then per pentagram
 * `id (4), number (2), worn`; `count (2)` and per errtel `id (4), number (2), host (4)`; `count (1)` and per item in the inventory
 * `slot, number (2)`; then the elemental damage and defense `(2 each)`; `1, result` of a store: 0 stored, 1 full, 2 not a pentagram or errtel;
 * `2, result` of wearing: 0 worn, 1 level too low, 2 not the hero's; `3, result` of an errtel move: 0 done, 1 kind taken, 2 not the hero's,
 * 3 Radiance locked. Pentagrams and errtels are items of group 12 (12/200 to 12/503).
 */
export type PentagramRow = { id: number; num: number; worn: boolean };
export type ErrtelRow = { id: number; num: number; host: number };
export type CarriedPentagram = { slot: number; num: number };
export type PentagramState = { pentagrams: PentagramRow[]; errtels: ErrtelRow[]; carried: CarriedPentagram[]; damage: number; defense: number };

/** Anger, Blessing, Integrity, Divinity (Radiance is locked until the expansion exists). */
export const KIND_COUNT = 4;
export const STORE_OK = 0;
export const STORE_FULL = 1;
export const WEAR_LEVEL = 1;
export const MOVE_KIND = 1;
export const MOVE_RADIANCE = 3;

/** The errtel kind of an item number (the server catalog: 12/221, 222, 505 Anger; 231, 232, 506 Blessing; 241, 242, 507 Integrity; 251, 252, 508 Divinity; 261 Radiance), or -1. */
export function errtelKind(num: number): number {
  if (num === 261) return 4;
  if (num >= 505 && num <= 508) return num - 505;
  return num >= 221 && num <= 252 && num % 10 <= 2 && num % 10 >= 1 ? Math.floor((num - 221) / 10) : -1;
}

export const askState = (): Uint8Array => Uint8Array.of(0);
const i32le = (id: number): number[] => [id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, (id >>> 24) & 0xff];
export const wearRequest = (id: number): Uint8Array => Uint8Array.of(1, ...i32le(id));
export const storeRequest = (inventorySlot: number): Uint8Array => Uint8Array.of(2, inventorySlot);
export const insertRequest = (errtel: number, pentagram: number): Uint8Array => Uint8Array.of(3, ...i32le(errtel), ...i32le(pentagram));
export const takeOutRequest = (errtel: number): Uint8Array => Uint8Array.of(4, ...i32le(errtel));

const u16 = (b: Uint8Array, at: number): number => b[at] | (b[at + 1] << 8);
const i32 = (b: Uint8Array, at: number): number => b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24);

/** The pentagrams, errtels, carried items and totals of a `0` answer. */
export function decodeState(payload: Uint8Array): PentagramState {
  const pentagrams: PentagramRow[] = [];
  let at = 3;
  for (let i = 0, n = u16(payload, 1); i < n && at + 7 <= payload.length; i++, at += 7) pentagrams.push({ id: i32(payload, at) >>> 0, num: u16(payload, at + 4), worn: payload[at + 6] === 1 });
  const errtels: ErrtelRow[] = [];
  const count = u16(payload, at);
  at += 2;
  for (let i = 0; i < count && at + 10 <= payload.length; i++, at += 10) errtels.push({ id: i32(payload, at) >>> 0, num: u16(payload, at + 4), host: i32(payload, at + 6) >>> 0 });
  const carried: CarriedPentagram[] = [];
  const n = payload[at] ?? 0;
  at += 1;
  for (let i = 0; i < n && at + 3 <= payload.length; i++, at += 3) carried.push({ slot: payload[at], num: u16(payload, at + 1) });
  return { pentagrams, errtels, carried, damage: u16(payload, at), defense: u16(payload, at + 2) };
}
