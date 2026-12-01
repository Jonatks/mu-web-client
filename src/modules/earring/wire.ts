/**
 * The Season 19 earrings, on module id `earring`: the server half is `S19Earring.cs` (openmu/plugins). Out: `0` asks for the state,
 * `1, side (1 left, 2 right), id (4, little endian)` wears an earring (id 0 takes the one of that side off), `2, inventory slot`
 * stores the earring of the inventory in the earring box, `3, id (4)` raises an earring one level. In: `0, count (2)` then per earring
 * `id (4), number (2), level, slot, option count` and per option `id, value (2, signed)`; then `set count` and per entry `id, value (2)`;
 * then the Lapidary Stones carried `(2)`, `count (1)` and per earring in the inventory `slot, number (2), level`;
 * `1, result` of a store: 0 stored, 1 full, 2 not an earring; `2, result` of wearing: 0 worn, 1 level too low, 2 wrong side;
 * `3, result, level` of a raise: 0 raised, 1 failed, 2 not enough stones, 3 not enough zen, 4 already at the top, 5 not the hero's;
 * `4, id (4)` out combines an earring of +11 or more into the next tier; in `4, result, number (2)`: 0 combined, 1 failed (back to +0),
 * 2 level under +11, 3 materials missing, 4 last tier, 5 not the hero's.
 * Earrings are items of group 12 (12/449 to 12/463).
 */
export type EarringOption = { id: number; value: number };
export type EarringRow = { id: number; num: number; level: number; slot: number; options: EarringOption[] };
export type CarriedEarring = { slot: number; num: number; level: number };
export type EarringState = { rows: EarringRow[]; set: EarringOption[]; stones: number; carried: CarriedEarring[] };

export const LEFT = 1;
export const RIGHT = 2;
export const MAX_LEVEL = 15;
export const STORE_OK = 0;
export const STORE_FULL = 1;
export const WEAR_OK = 0;
export const WEAR_LEVEL = 1;
export const RAISE_OK = 0;
export const RAISE_FAILED = 1;
export const RAISE_STONES = 2;
export const RAISE_ZEN = 3;
export const RAISE_TOP = 4;
export const COMBINE_OK = 0;
export const COMBINE_FAILED = 1;
export const COMBINE_LOW = 2;
export const COMBINE_MISSING = 3;
export const COMBINE_LAST = 4;
export const COMBINE_MIN_LEVEL = 11;

export const askState = (): Uint8Array => Uint8Array.of(0);
export const wearRequest = (side: number, id: number): Uint8Array => Uint8Array.of(1, side, id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, (id >>> 24) & 0xff);
export const storeRequest = (inventorySlot: number): Uint8Array => Uint8Array.of(2, inventorySlot);
export const raiseRequest = (id: number): Uint8Array => Uint8Array.of(3, id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, (id >>> 24) & 0xff);

export const combineRequest = (id: number): Uint8Array => Uint8Array.of(4, id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, (id >>> 24) & 0xff);

const u16 = (b: Uint8Array, at: number): number => b[at] | (b[at + 1] << 8);
const i16 = (b: Uint8Array, at: number): number => (u16(b, at) << 16) >> 16;
const i32 = (b: Uint8Array, at: number): number => b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24);

/** The earrings, the set bonus, the stones and the carried earrings of a `0` answer. */
export function decodeState(payload: Uint8Array): EarringState {
  const count = u16(payload, 1);
  const rows: EarringRow[] = [];
  let at = 3;
  for (let i = 0; i < count && at + 9 <= payload.length; i++) {
    const options: EarringOption[] = [];
    const row: EarringRow = { id: i32(payload, at) >>> 0, num: u16(payload, at + 4), level: payload[at + 6], slot: payload[at + 7], options };
    const n = payload[at + 8];
    at += 9;
    for (let k = 0; k < n && at + 3 <= payload.length; k++, at += 3) options.push({ id: payload[at], value: i16(payload, at + 1) });
    rows.push(row);
  }
  const set: EarringOption[] = [];
  const sets = payload[at] ?? 0;
  at += 1;
  for (let k = 0; k < sets && at + 3 <= payload.length; k++, at += 3) set.push({ id: payload[at], value: i16(payload, at + 1) });
  const stones = u16(payload, at);
  at += 2;
  const carried: CarriedEarring[] = [];
  const n = payload[at] ?? 0;
  for (let i = 0, p = at + 1; i < n && p + 4 <= payload.length; i++, p += 4) carried.push({ slot: payload[p], num: u16(payload, p + 1), level: payload[p + 3] });
  return { rows, set, stones, carried };
}
