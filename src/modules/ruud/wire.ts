/**
 * The Season 19 Ruud, on module id `ruud`: the server half is `S19Ruud.cs` (openmu/plugins). Out: `0` asks for the
 * balance, `1` for the shop of the hero's class, `2, index (2, little endian)` buys a product. In: `0, balance (4)`,
 * `1, count (2)` then per product `index (2), group, number (2), price (4), skill`, `2, result, balance (4)` with
 * result 0 bought, 1 not enough Ruud, 2 inventory full, 3 not possible.
 */
export type RuudProduct = { index: number; group: number; num: number; price: number; skill: boolean };

export const BUY_OK = 0;
export const BUY_NOT_ENOUGH = 1;
export const BUY_FULL = 2;

const PRODUCT_BYTES = 10;

export const askBalance = (): Uint8Array => Uint8Array.of(0);
export const askShop = (): Uint8Array => Uint8Array.of(1);
export const buyRequest = (index: number): Uint8Array => Uint8Array.of(2, index & 0xff, (index >> 8) & 0xff);

const u32 = (b: Uint8Array, at: number): number => (b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24)) >>> 0;

/** The balance of a `0` answer. */
export const decodeBalance = (payload: Uint8Array): number => u32(payload, 1);

/** The products of a `1` answer. */
export function decodeShop(payload: Uint8Array): RuudProduct[] {
  const count = payload[1] | (payload[2] << 8);
  const products: RuudProduct[] = [];
  for (let i = 0, at = 3; i < count && at + PRODUCT_BYTES <= payload.length; i++, at += PRODUCT_BYTES) {
    products.push({
      index: payload[at] | (payload[at + 1] << 8),
      group: payload[at + 2],
      num: payload[at + 3] | (payload[at + 4] << 8),
      price: u32(payload, at + 5),
      skill: payload[at + 9] === 1,
    });
  }
  return products;
}

/** The result and balance of a `2` answer. */
export const decodeBuy = (payload: Uint8Array): { result: number; balance: number } => ({ result: payload[1], balance: u32(payload, 2) });
