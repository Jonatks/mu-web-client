/**
 * The Season 19 Muun, on module id `muun`: the server half is `S19Muun.cs` (openmu/plugins). Out: `0` asks for the state,
 * `1, slot (1 main, 2 sub), id (4, little endian)` equips a Muun (id 0 empties the slot), `2, inventory slot` stores the Muun
 * of the inventory in the Muun inventory. In: `0, count (2)` then per Muun `id (4), number (2), level, slot, seconds left (4, signed)`,
 * then `count (1)` and per Muun in the inventory `slot, number (2)`; `1, result` of a store: 0 stored, 1 full, 2 not a Muun;
 * `2, result` of a merge: 0 raised, 1 refused, 2 already at its top level. Out `3, target id (4), source id (4)` merges a level 1 copy into the target.
 * `3, result` of an evolution: 0 evolved, 1 refused, 2 no Evolution Stone, 3 not enough energy. Out `4, target id (4)` evolves the Muun with copies of it.
 * `4, result` of an exchange: 0 done, 1 refused. Out `5, exchange id` trades copies of a Muun for another (`EXCHANGES`).
 * Muuns are items of group 15 (the Season 19 group 16, see ops/faseS/s19_remap.json).
 */
export type MuunRow = { id: number; num: number; level: number; slot: number; seconds: number };
export type CarriedMuun = { slot: number; num: number };

export const MAIN = 1;
export const SUB = 2;
export const STORE_OK = 0;
export const STORE_FULL = 1;
export const MERGE_OK = 0;
export const MERGE_MAXED = 2;
export const EVOLVE_OK = 0;
export const EVOLVE_NO_STONE = 2;
export const EVOLVE_NO_ENERGY = 3;

const ROW_BYTES = 12;

export const askState = (): Uint8Array => Uint8Array.of(0);
export const equipRequest = (slot: number, id: number): Uint8Array => Uint8Array.of(1, slot, id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, (id >>> 24) & 0xff);
export const storeRequest = (inventorySlot: number): Uint8Array => Uint8Array.of(2, inventorySlot);

export const mergeRequest = (target: number, source: number): Uint8Array =>
  Uint8Array.of(3, target & 0xff, (target >> 8) & 0xff, (target >> 16) & 0xff, (target >>> 24) & 0xff, source & 0xff, (source >> 8) & 0xff, (source >> 16) & 0xff, (source >>> 24) & 0xff);

export const evolveRequest = (target: number): Uint8Array => Uint8Array.of(4, target & 0xff, (target >> 8) & 0xff, (target >> 16) & 0xff, (target >>> 24) & 0xff);

export const EXCHANGE_OK = 0;

/** Monica's exchanges, by id (MuunExchange.xml; the same table is `S19MuunExchange` in S19Muun.cs): the Muun given, how many, the Muun received. */
export const EXCHANGES: readonly { id: number; input: number; count: number; output: number }[] = [
  { id: 0, input: 383, count: 2, output: 411 },
  { id: 1, input: 385, count: 2, output: 413 },
  { id: 2, input: 227, count: 3, output: 409 },
  { id: 3, input: 375, count: 2, output: 326 },
  { id: 4, input: 377, count: 2, output: 328 },
  { id: 5, input: 379, count: 2, output: 330 },
];

export const exchangeRequest = (id: number): Uint8Array => Uint8Array.of(5, id);

const u16 = (b: Uint8Array, at: number): number => b[at] | (b[at + 1] << 8);
const i32 = (b: Uint8Array, at: number): number => b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24);

/** The Muuns and the carried ones of a `0` answer. */
export function decodeState(payload: Uint8Array): { rows: MuunRow[]; carried: CarriedMuun[] } {
  const count = u16(payload, 1);
  const rows: MuunRow[] = [];
  let at = 3;
  for (let i = 0; i < count && at + ROW_BYTES <= payload.length; i++, at += ROW_BYTES) {
    rows.push({ id: i32(payload, at) >>> 0, num: u16(payload, at + 4), level: payload[at + 6], slot: payload[at + 7], seconds: i32(payload, at + 8) });
  }
  const carried: CarriedMuun[] = [];
  const n = payload[at] ?? 0;
  for (let i = 0, p = at + 1; i < n && p + 3 <= payload.length; i++, p += 3) carried.push({ slot: payload[p], num: u16(payload, p + 1) });
  return { rows, carried };
}
