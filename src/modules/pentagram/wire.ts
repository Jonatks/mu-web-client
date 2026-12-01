/**
 * The Season 19 pentagram, on module id `pentagram`: the server half is `S19Pentagram.cs` (openmu/plugins). Out: `0` asks for the state,
 * `1, id (4, little endian)` wears a pentagram (id 0 takes it off), `2, inventory slot` stores the pentagram or errtel of the inventory,
 * `3, errtel (4), pentagram (4)` puts an errtel into a pentagram, `4, errtel (4)` takes it out. In: `0, count (2)` then per pentagram
 * `id (4), number (2), worn`; `count (2)` and per errtel `id (4), number (2), host (4)`; `count (1)` and per item in the inventory
 * `slot, number (2)`; then the elemental damage and defense `(2 each)`; `1, result` of a store: 0 stored, 1 full, 2 not a pentagram or errtel;
 * `2, result` of wearing: 0 worn, 1 level too low, 2 not the hero's; `3, result` of an errtel move: 0 done, 1 kind taken, 2 not the hero's,
 * 3 Radiance locked, 4 the errtel broke coming out. Adniel: `5, errtel (4)` raises its level, `6, left (4), right (4)` joins two into the next rank.
 * Per errtel the state adds `rank, level, chance to level up (2, of 10000), zen (4) and runes of the level up, zen of the rank up (4), count (1)` and per option
 * `length (1), UTF-8 text`; the elemental runes carried (2) close it. `4, result, level` answers a level up: 0 raised, 1 failed, 2 refused, 3 no zen, 4 no runes;
 * `5, result` a rank up: 0 done, 1 refused, 2 top rank, 3 no zen. Pentagrams and errtels are items of group 12 (12/200 to 12/503).
 */
export type PentagramRow = { id: number; num: number; worn: boolean };
export type ErrtelRow = {
  id: number; num: number; host: number; rank: number; level: number;
  /** Chance (of 10000) to reach the next level, 0 at the top; its zen and Elemental Runes; the zen to rank up (0 at the top rank); the option texts. */
  rate: number; zen: number; runes: number; rankZen: number; texts: string[];
};
export type CarriedPentagram = { slot: number; num: number };
export type PentagramState = { pentagrams: PentagramRow[]; errtels: ErrtelRow[]; carried: CarriedPentagram[]; damage: number; defense: number; runes: number };

/** Anger, Blessing, Integrity, Divinity (Radiance is locked until the expansion exists). */
export const KIND_COUNT = 4;
export const STORE_OK = 0;
export const STORE_FULL = 1;
export const WEAR_LEVEL = 1;
export const MOVE_KIND = 1;
export const MOVE_RADIANCE = 3;
export const MOVE_BROKE = 4;
export const LEVEL_OK = 0;
export const LEVEL_FAILED = 1;
export const LEVEL_NO_ZEN = 3;
export const LEVEL_NO_RUNES = 4;
export const RANK_OK = 0;
export const RANK_TOP = 2;
export const RANK_NO_ZEN = 3;
/** The level from which two errtels can be joined into the next rank. */
export const RANK_UP_LEVEL = 7;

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
export const levelUpRequest = (errtel: number): Uint8Array => Uint8Array.of(5, ...i32le(errtel));
export const rankUpRequest = (left: number, right: number): Uint8Array => Uint8Array.of(6, ...i32le(left), ...i32le(right));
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
  const text = new TextDecoder();
  for (let i = 0; i < count && at + 24 <= payload.length; i++) {
    const row: ErrtelRow = {
      id: i32(payload, at) >>> 0, num: u16(payload, at + 4), host: i32(payload, at + 6) >>> 0, rank: payload[at + 10], level: payload[at + 11],
      rate: u16(payload, at + 12), zen: i32(payload, at + 14) >>> 0, runes: payload[at + 18], rankZen: i32(payload, at + 19) >>> 0, texts: [],
    };
    at += 24;
    for (let k = 0, n = payload[at - 1]; k < n && at < payload.length; k++) {
      const len = payload[at];
      row.texts.push(text.decode(payload.subarray(at + 1, at + 1 + len)));
      at += 1 + len;
    }
    errtels.push(row);
  }
  const carried: CarriedPentagram[] = [];
  const n = payload[at] ?? 0;
  at += 1;
  for (let i = 0; i < n && at + 3 <= payload.length; i++, at += 3) carried.push({ slot: payload[at], num: u16(payload, at + 1) });
  return { pentagrams, errtels, carried, damage: u16(payload, at), defense: u16(payload, at + 2), runes: u16(payload, at + 4) };
}
